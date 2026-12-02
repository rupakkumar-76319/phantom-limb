/**
 * PairingNode — runs on the phone.
 * Joins a room by code, connects to the host, streams sensor events.
 */

import { SignalSocket } from './SignalSocket.js'
import { PeerConnection } from './PeerConnection.js'
import type { PairEvent, PeerInfo } from './types.js'

export class PairingNode {
  private signal: SignalSocket
  private hostConn: PeerConnection | null = null
  private localId = ''
  private listeners: ((e: PairEvent) => void)[] = []
  private reconnectDownSince: number | null = null

  constructor(roomCode: string, signalBase: string) {
    this.signal = new SignalSocket(`${signalBase}/room/${roomCode}`, 'node')
    this.signal.connect()
    this.signal.on((msg) => {
      if (msg.type === 'room-state') {
        this.localId = msg.peerId
        const host = msg.peers.find((p: PeerInfo) => p.role === 'host')
        if (host) this.connectToHost(host.peerId)
      } else if (msg.type === 'peer-joined' && msg.role === 'host') {
        this.connectToHost(msg.peerId)
      } else if (msg.type === 'peer-left') {
        if (this.hostConn) {
          this.reconnectDownSince = Date.now()
          this.emit({ type: 'disconnected', peerId: msg.peerId })
        }
      }
    })
  }

  /** Send a sensor event to the host */
  send(payload: unknown): void {
    this.hostConn?.send(payload)
  }

  on(listener: (e: PairEvent) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  close(): void {
    this.hostConn?.close()
    this.signal.close()
  }

  private connectToHost(hostId: string): void {
    this.hostConn?.close()
    const pc = new PeerConnection(this.signal, this.localId, hostId, false)
    pc.onStateChange = (state) => {
      if (state === 'connected') {
        const downMs = this.reconnectDownSince ? Date.now() - this.reconnectDownSince : 0
        this.reconnectDownSince = null
        if (downMs > 0) {
          this.emit({ type: 'reconnected', peerId: hostId, downMs })
        } else {
          this.emit({ type: 'connected', peerId: hostId })
        }
      }
    }
    pc.onData = (payload) => {
      this.emit({ type: 'data', peerId: hostId, payload })
    }
    this.hostConn = pc
  }

  private emit(e: PairEvent): void {
    for (const l of this.listeners) l(e)
  }
}
