/**
 * dev-signal — local WebSocket signalling server for development/testing.
 * Mirrors the limb-signal Durable Object logic without Cloudflare deps.
 * Usage: node src/index.js  (port 8787 by default, matches wrangler dev)
 */

import { WebSocketServer, WebSocket } from 'ws'
import { IncomingMessage } from 'http'

const PORT = Number(process.env.PORT ?? 8787)

type Peer = { ws: WebSocket; role: 'host' | 'node'; joined: number }
const rooms = new Map<string, Map<string, Peer>>()

const wss = new WebSocketServer({ port: PORT })

wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
  const match = url.pathname.match(/^\/room\/([A-Za-z0-9_-]{4,64})$/)

  if (!match) {
    ws.close(1008, 'Bad room path')
    return
  }

  const roomId = match[1]!
  const role = (url.searchParams.get('role') ?? 'node') as 'host' | 'node'
  const peerId = Math.random().toString(36).slice(2, 10)

  if (!rooms.has(roomId)) rooms.set(roomId, new Map())
  const room = rooms.get(roomId)!

  // Send room state to new peer
  const existing = [...room.entries()].map(([id, p]) => ({ peerId: id, role: p.role }))
  ws.send(JSON.stringify({ type: 'room-state', peerId, peers: existing }))

  // Broadcast join to existing peers
  broadcast(room, { type: 'peer-joined', peerId, role }, peerId)

  room.set(peerId, { ws, role, joined: Date.now() })

  ws.on('message', (raw) => {
    let data: Record<string, unknown>
    try {
      data = JSON.parse(raw.toString()) as Record<string, unknown>
    } catch {
      return
    }
    const target = typeof data['to'] === 'string' ? data['to'] : null
    if (target) {
      const peer = room.get(target)
      if (peer?.ws.readyState === WebSocket.OPEN) {
        peer.ws.send(JSON.stringify({ ...data, from: peerId }))
      }
    } else {
      broadcast(room, { ...data, from: peerId }, peerId)
    }
  })

  ws.on('close', () => {
    room.delete(peerId)
    broadcast(room, { type: 'peer-left', peerId })
    if (room.size === 0) rooms.delete(roomId)
  })
})

function broadcast(room: Map<string, Peer>, msg: unknown, exceptId?: string): void {
  const text = JSON.stringify(msg)
  for (const [id, peer] of room) {
    if (id !== exceptId && peer.ws.readyState === WebSocket.OPEN) {
      peer.ws.send(text)
    }
  }
}

console.warn(`dev-signal listening on ws://localhost:${PORT}`)
console.warn('Room path: ws://localhost:' + PORT + '/room/<roomId>?role=host|node')
