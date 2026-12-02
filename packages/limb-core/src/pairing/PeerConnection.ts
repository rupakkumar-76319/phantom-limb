/**
 * PeerConnection — wraps RTCPeerConnection for one peer.
 * Handles offer/answer/ICE via the signal socket.
 */

import { SignalSocket } from './SignalSocket.js'
import type { SignalMessage } from './types.js'

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.cloudflare.com:3478' },
  // TURN added at runtime from env if available
]

export class PeerConnection {
  private pc: RTCPeerConnection
  private dc: RTCDataChannel | null = null
  private offCleanup: (() => void) | null = null

  onData: ((payload: unknown) => void) | null = null
  onStateChange: ((state: RTCPeerConnectionState) => void) | null = null

  constructor(
    private readonly signal: SignalSocket,
    private readonly localId: string,
    private readonly remoteId: string,
    private readonly isInitiator: boolean,
    turnConfig?: RTCIceServer
  ) {
    const iceServers = turnConfig ? [...ICE_SERVERS, turnConfig] : ICE_SERVERS
    this.pc = new RTCPeerConnection({ iceServers })

    this.pc.onconnectionstatechange = () => {
      this.onStateChange?.(this.pc.connectionState)
    }

    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    this.pc.onicecandidate = ({ candidate }) => {
      if (!candidate) return
      this.signal.send({
        type: 'ice',
        from: this.localId,
        to: this.remoteId,
        candidate: candidate.toJSON(),
      })
    }

    if (isInitiator) {
      this.dc = this.pc.createDataChannel('phantom', { ordered: true })
      this.setupDataChannel(this.dc)
    } else {
      this.pc.ondatachannel = ({ channel }) => {
        this.dc = channel
        this.setupDataChannel(channel)
      }
    }

    this.offCleanup = this.signal.on((msg) => { void this.handleSignal(msg) })
  }

  async initiate(): Promise<void> {
    const offer = await this.pc.createOffer()
    await this.pc.setLocalDescription(offer)
    this.signal.send({
      type: 'offer',
      from: this.localId,
      to: this.remoteId,
      sdp: offer,
    })
  }

  send(payload: unknown): void {
    if (this.dc?.readyState === 'open') {
      this.dc.send(JSON.stringify(payload))
    }
  }

  close(): void {
    this.offCleanup?.()
    this.dc?.close()
    this.pc.close()
  }

  private setupDataChannel(dc: RTCDataChannel): void {
    dc.onmessage = ({ data }) => {
      try {
        this.onData?.(JSON.parse(data as string))
      } catch {
        // ignore
      }
    }
  }

  private async handleSignal(msg: SignalMessage): Promise<void> {
    if (msg.type === 'offer' && msg.from === this.remoteId) {
      await this.pc.setRemoteDescription(msg.sdp)
      const answer = await this.pc.createAnswer()
      await this.pc.setLocalDescription(answer)
      this.signal.send({ type: 'answer', from: this.localId, to: this.remoteId, sdp: answer })
    } else if (msg.type === 'answer' && msg.from === this.remoteId) {
      await this.pc.setRemoteDescription(msg.sdp)
    } else if (msg.type === 'ice' && msg.from === this.remoteId) {
      await this.pc.addIceCandidate(msg.candidate)
    }
  }
}
