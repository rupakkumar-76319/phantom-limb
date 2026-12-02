import type { SensorEvent, SensorConfig } from './types.js'

export class CameraSensor {
  private stream: MediaStream | null = null
  private video: HTMLVideoElement | null = null
  private rafId = 0
  private stopped = false

  async start(
    config: SensorConfig['camera'] = {},
    onFrame: (e: SensorEvent & { sensor: 'camera' }) => void
  ): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: config.width ?? 640,
        height: config.height ?? 480,
        facingMode: config.facingMode ?? 'environment',
      },
      audio: false,
    })

    this.video = document.createElement('video')
    this.video.srcObject = this.stream
    this.video.muted = true
    this.video.playsInline = true
    await this.video.play()

    const tick = async () => {
      if (this.stopped || !this.video) return
      const frame = await createImageBitmap(this.video)
      onFrame({ sensor: 'camera', ts: Date.now(), frame })
      this.rafId = requestAnimationFrame(() => void tick())
    }
    this.rafId = requestAnimationFrame(() => void tick())
  }

  stop(): void {
    this.stopped = true
    cancelAnimationFrame(this.rafId)
    this.stream?.getTracks().forEach((t) => t.stop())
    this.video?.remove()
    this.video = null
    this.stream = null
  }

  getStream(): MediaStream | null {
    return this.stream
  }
}
