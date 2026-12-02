export type PeerInfo = {
  peerId: string
  role: 'host' | 'node'
}

export type PairEvent =
  | { type: 'connected'; peerId: string }
  | { type: 'disconnected'; peerId: string }
  | { type: 'offline-alarm'; peerId: string; since: number }
  | { type: 'reconnected'; peerId: string; downMs: number }
  | { type: 'data'; peerId: string; payload: unknown }

export type SignalMessage =
  | { type: 'room-state'; peerId: string; peers: PeerInfo[] }
  | { type: 'peer-joined'; peerId: string; role: 'host' | 'node' }
  | { type: 'peer-left'; peerId: string }
  | { type: 'offer'; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: 'answer'; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: 'ice'; from: string; to: string; candidate: RTCIceCandidateInit }
