/**
 * SignalSocket — manages the WebSocket connection to limb-signal.
 * Handles reconnection with exponential backoff.
 */

import type { SignalMessage } from './types.js'

type Handler = (msg: SignalMessage) => void

const BACKOFF_MS = [500, 1000, 2000, 4000, 8000, 15000]

export class SignalSocket {
  private ws: WebSocket | null = null
  private handlers: Handler[] = []
  private attempt = 0
  private closed = false
  private pendingQueue: SignalMessage[] = []

  constructor(
    private readonly url: string,
    private readonly role: 'host' | 'node'
  ) {}

  connect(): void {
    if (this.closed) return
    const fullUrl = `${this.url}?role=${this.role}`
    this.ws = new WebSocket(fullUrl)

    this.ws.onopen = () => {
      this.attempt = 0
      // Flush queued messages
      for (const msg of this.pendingQueue) this.sendRaw(msg)
      this.pendingQueue = []
    }

    this.ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data as string) as SignalMessage
        for (const h of this.handlers) h(msg)
      } catch {
        // malformed
      }
    }

    this.ws.onclose = () => {
      if (this.closed) return
      const delay = BACKOFF_MS[Math.min(this.attempt, BACKOFF_MS.length - 1)]!
      this.attempt++
      setTimeout(() => this.connect(), delay)
    }

    this.ws.onerror = () => this.ws?.close()
  }

  send(msg: SignalMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.sendRaw(msg)
    } else {
      this.pendingQueue.push(msg)
    }
  }

  on(handler: Handler): () => void {
    this.handlers.push(handler)
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler)
    }
  }

  close(): void {
    this.closed = true
    this.ws?.close()
  }

  private sendRaw(msg: SignalMessage): void {
    this.ws?.send(JSON.stringify(msg))
  }
}
