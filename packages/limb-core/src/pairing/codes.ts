import QRCode from 'qrcode'

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I ambiguity

/** Generate a 6-character room code */
export function generateRoomCode(): string {
  const arr = new Uint8Array(6)
  crypto.getRandomValues(arr)
  return Array.from(arr)
    .map((b) => CHARS[b % CHARS.length]!)
    .join('')
}

/** Build a full pairing URL for a room code */
export function roomUrl(code: string, signalBase: string): string {
  return `${location.origin}/node?room=${code}&signal=${encodeURIComponent(signalBase)}`
}

/** Render a QR code as a data URL (PNG) */
export async function generateQRDataURL(code: string, signalBase: string): Promise<string> {
  const url = roomUrl(code, signalBase)
  return QRCode.toDataURL(url, {
    width: 300,
    margin: 2,
    color: { dark: '#f1f5f9', light: '#0f172a' },
  })
}
