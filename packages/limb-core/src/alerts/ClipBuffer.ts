/**
 * ClipBuffer — keeps a rolling 10-second buffer of camera frames.
 * When an alert fires, call capture() to get a Blob of the last 10 s.
 */

const BUFFER_DURATION_MS = 10_000
const FPS = 5

export class ClipBuffer {
  private frames: Array<{ bitmap: ImageBitmap; ts: number }> = []
  private canvas: OffscreenCanvas
  private ctx: OffscreenCanvasRenderingContext2D

  constructor(width = 640, height = 480) {
    this.canvas = new OffscreenCanvas(width, height)
    this.ctx = this.canvas.getContext('2d') as OffscreenCanvasRenderingContext2D
  }

  push(frame: ImageBitmap): void {
    const now = Date.now()
    this.frames.push({ bitmap: frame, ts: now })
    // Trim frames older than buffer window
    const cutoff = now - BUFFER_DURATION_MS
    this.frames = this.frames.filter((f) => f.ts >= cutoff)
  }

  /**
   * Render buffered frames into a WebM video Blob.
   * Falls back to a GIF-like series of JPEG frames in a zip if
   * MediaRecorder is not available.
   */
  async capture(): Promise<Blob> {
    if (this.frames.length === 0) return new Blob([], { type: 'video/webm' })

    // Sample at target FPS
    const step = Math.max(1, Math.floor(this.frames.length / (BUFFER_DURATION_MS / 1000 * FPS)))
    const sampled = this.frames.filter((_, i) => i % step === 0)

    // Use MediaRecorder on a canvas stream
    const stream = (this.canvas as unknown as HTMLCanvasElement).captureStream?.(FPS)
    if (!stream) {
      // Fallback: return last frame as JPEG
      const last = this.frames[this.frames.length - 1]!
      this.ctx.drawImage(last.bitmap, 0, 0)
      return this.canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 })
    }

    return new Promise<Blob>((resolve) => {
      const chunks: BlobPart[] = []
      const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' })
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }))
      rec.start()

      let i = 0
      const drawNext = () => {
        if (i >= sampled.length) { rec.stop(); return }
        this.ctx.drawImage(sampled[i]!.bitmap, 0, 0)
        i++
        setTimeout(drawNext, 1000 / FPS)
      }
      drawNext()
    })
  }
}
