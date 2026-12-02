/**
 * PairingHost — runs on the dashboard (laptop/desktop).
 * Generates room codes, renders QR, manages node connections,
 * fires offline alarms when a node goes silent.
 */

import { SignalSocket } from './SignalSocket.js'
import { PeerConnection } from './PeerConnection.js'
import { generateRoomCode, generateQRDataURL } from './codes.js'
import type { PairEvent, PeerInfo } from './types.js'

const OFFLINE_ALARM_MS = 40_000 // 40 s of silence = offline alarm

export class PairingHost {
  readonly roomCode: string
  private signal: SignalSocket
  private peers: Map<string, PeerConnection> = new Map()
  private heartbeatTimers: Map<string, ReturnType<typeof setTimeout>> = new Map()
  private listeners: ((e: PairEvent) => void)[] = []
  private localId = ''

  constructor(signalBase: string) {
    this.roomCode = generateRoomCode()
    this.signal = new SignalSocket(`${signalBase}/room/${this.roomCode}`, 'host')
    this.signal.connect()
    this.signal.on((msg) => {
      if (msg.type === 'room-state') {
        this.localId = msg.peerId
        // Connect to any nodes already in the room
        for (const peer of msg.peers) {
          if (peer.role === 'node') this.connectTo(peer)
        }
      } else if (msg.type === 'peer-joined' && msg.role === 'node') {
        this.connectTo({ peerId: msg.peerId, role: 'node' })
      } else if (msg.type === 'peer-left') {
        this.removePeer(msg.peerId)
      }
    })
  }

  async getQRDataURL(signalBase: string): Promise<string> {
    return generateQRDataURL(this.roomCode, signalBase)
  }

  on(listener: (e: PairEvent) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  sendTo(peerId: string, payload: unknown): void {
    this.peers.get(peerId)?.send(payload)
  }

  close(): void {
    for (const pc of this.peers.values()) pc.close()
    this.signal.close()
    for (const t of this.heartbeatTimers.values()) clearTimeout(t)
  }

  private connectTo(peer: PeerInfo): void {
    if (this.peers.has(peer.peerId)) return
    const pc = new PeerConnection(this.signal, this.localId, peer.peerId, true)
    pc.onData = (payload) => {
      this.resetOfflineTimer(peer.peerId)
      this.emit({ type: 'data', peerId: peer.peerId, payload })
    }
    pc.onStateChange = (state) => {
      if (state === 'connected') {
        this.emit({ type: 'connected', peerId: peer.peerId })
        this.resetOfflineTimer(peer.peerId)
      } else if (state === 'disconnected' || state === 'failed') {
        this.startOfflineTimer(peer.peerId)
      }
    }
    this.peers.set(peer.peerId, pc)
    void pc.initiate()
  }

  private removePeer(peerId: string): void {
    this.peers.get(peerId)?.close()
    this.peers.delete(peerId)
    clearTimeout(this.heartbeatTimers.get(peerId))
    this.heartbeatTimers.delete(peerId)
    this.emit({ type: 'disconnected', peerId })
  }

  private startOfflineTimer(peerId: string): void {
    clearTimeout(this.heartbeatTimers.get(peerId))
    const since = Date.now()
    const t = setTimeout(() => {
      this.emit({ type: 'offline-alarm', peerId, since })
    }, OFFLINE_ALARM_MS)
    this.heartbeatTimers.set(peerId, t)
  }

  private resetOfflineTimer(peerId: string): void {
    clearTimeout(this.heartbeatTimers.get(peerId))
    this.heartbeatTimers.delete(peerId)
  }

  private emit(e: PairEvent): void {
    for (const l of this.listeners) l(e)
  }
}
