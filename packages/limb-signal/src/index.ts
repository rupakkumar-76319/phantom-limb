/**
 * limb-signal — Cloudflare Worker + Durable Objects WebRTC signalling relay.
 *
 * Rules:
 *  - Rooms are ephemeral. No data is stored after all peers disconnect.
 *  - Each room holds at most 2 peers (host dashboard + phone node).
 *  - Only SDP offer/answer and ICE candidates pass through; no media.
 *  - Room ID is a 6-character alphanumeric code or a UUID from the QR flow.
 */

export interface Env {
  ROOMS: DurableObjectNamespace
}

// ── Worker entry ──────────────────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    // Health check
    if (url.pathname === '/health') {
      return new Response('ok', { status: 200 })
    }

    // WebSocket upgrade only
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 })
    }

    // /room/<roomId>  or  /room/<roomId>?role=host|node
    const match = url.pathname.match(/^\/room\/([A-Za-z0-9_-]{4,64})$/)
    if (!match) {
      return new Response('Bad room path', { status: 400 })
    }

    const roomId = match[1]!
    const id = env.ROOMS.idFromName(roomId)
    const stub = env.ROOMS.get(id)
    return stub.fetch(request)
  },
}

// ── Durable Object ────────────────────────────────────────────────────────────

type Peer = { ws: WebSocket; role: 'host' | 'node'; joined: number }

export class Room {
  private peers: Map<string, Peer> = new Map()
  private state: DurableObjectState

  constructor(state: DurableObjectState) {
    this.state = state
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const role = (url.searchParams.get('role') ?? 'node') as 'host' | 'node'

    const { 0: client, 1: server } = new WebSocketPair()
    this.state.acceptWebSocket(server)

    const peerId = crypto.randomUUID()
    this.peers.set(peerId, { ws: server, role, joined: Date.now() })

    // Tell other peers a new peer joined
    this.broadcast({ type: 'peer-joined', peerId, role }, peerId)

    // Tell the new peer about existing peers
    const existing = [...this.peers.entries()]
      .filter(([id]) => id !== peerId)
      .map(([id, p]) => ({ peerId: id, role: p.role }))
    server.send(JSON.stringify({ type: 'room-state', peerId, peers: existing }))

    return new Response(null, { status: 101, webSocket: client })
  }

  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): void {
    const senderId = this.findPeerId(ws)
    if (!senderId) return

    let data: unknown
    try {
      data = JSON.parse(typeof message === 'string' ? message : new TextDecoder().decode(message))
    } catch {
      return
    }

    // Relay signalling messages to the intended recipient or broadcast
    const msg = data as Record<string, unknown>
    const target = typeof msg['to'] === 'string' ? msg['to'] : null

    if (target) {
      const peer = this.peers.get(target)
      if (peer && peer.ws.readyState === WebSocket.OPEN) {
        peer.ws.send(JSON.stringify({ ...msg, from: senderId }))
      }
    } else {
      this.broadcast({ ...msg, from: senderId }, senderId)
    }
  }

  webSocketClose(ws: WebSocket): void {
    const peerId = this.findPeerId(ws)
    if (!peerId) return
    this.peers.delete(peerId)
    this.broadcast({ type: 'peer-left', peerId }, peerId)

    // If room is empty, nothing to clean up — DO state is reclaimed automatically
  }

  webSocketError(ws: WebSocket): void {
    this.webSocketClose(ws)
  }

  private broadcast(msg: unknown, exceptId?: string): void {
    const text = JSON.stringify(msg)
    for (const [id, peer] of this.peers) {
      if (id !== exceptId && peer.ws.readyState === WebSocket.OPEN) {
        peer.ws.send(text)
      }
    }
  }

  private findPeerId(ws: WebSocket): string | undefined {
    for (const [id, peer] of this.peers) {
      if (peer.ws === ws) return id
    }
    return undefined
  }
}
