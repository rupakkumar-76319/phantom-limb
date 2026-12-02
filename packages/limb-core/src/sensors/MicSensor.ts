import type { SensorEvent, SensorConfig } from './types.js'

export class MicSensor {
  private stream: MediaStream | null = null
  private ctx: AudioContext | null = null
  private processor: ScriptProcessorNode | null = null

  async start(
    config: SensorConfig['mic'] = {},
    onSample: (e: SensorEvent & { sensor: 'mic' }) => void
  ): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    this.ctx = new AudioContext({ sampleRate: config.sampleRate ?? 16000 })
    const source = this.ctx.createMediaStreamSource(this.stream)
    // 4096 samples ≈ 256 ms at 16 kHz
    this.processor = this.ctx.createScriptProcessor(4096, 1, 1)
    this.processor.onaudioprocess = (ev) => {
      const buf = ev.inputBuffer.getChannelData(0)!
      // RMS
      let sum = 0
      for (let i = 0; i < buf.length; i++) sum += buf[i]! * buf[i]!
      const rms = Math.sqrt(sum / buf.length)
      onSample({ sensor: 'mic', ts: Date.now(), rms, buffer: buf.slice() })
    }
    source.connect(this.processor)
    this.processor.connect(this.ctx.destination)
  }

  stop(): void {
    this.processor?.disconnect()
    this.ctx?.close().catch(() => undefined)
    this.stream?.getTracks().forEach((t) => t.stop())
    this.stream = null
    this.ctx = null
    this.processor = null
  }
}
