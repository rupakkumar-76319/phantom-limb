/**
 * MLScheduler — runs detectors on camera frames and mic buffers.
 * Throttles inference to stay under 10 fps on low-end phones.
 */

import { PoseDetector } from './PoseDetector.js'
import { PersonDetector } from './PersonDetector.js'
import { SoundDetector } from './SoundDetector.js'
import type { MLResult, MLDetectionType } from './types.js'

const FRAME_BUDGET_MS = 100 // ~10 fps

export class MLScheduler {
  private pose = new PoseDetector()
  private person = new PersonDetector()
  private sound = new SoundDetector()
  private loaded: Set<MLDetectionType> = new Set()
  private handlers: ((r: MLResult) => void)[] = []
  private lastFrameTs = 0

  async enable(types: MLDetectionType[]): Promise<void> {
    await Promise.all(
      types.map(async (t) => {
        if (this.loaded.has(t)) return
        if (t === 'pose') await this.pose.load()
        else if (t === 'person') await this.person.load()
        else if (t === 'sound') await this.sound.load()
        this.loaded.add(t)
      })
    )
  }

  on(handler: (r: MLResult) => void): () => void {
    this.handlers.push(handler)
    return () => { this.handlers = this.handlers.filter((h) => h !== handler) }
  }

  processFrame(frame: ImageBitmap): void {
    const now = Date.now()
    if (now - this.lastFrameTs < FRAME_BUDGET_MS) return
    this.lastFrameTs = now

    if (this.loaded.has('pose')) {
      const r = this.pose.detect(frame, now)
      if (r) this.emit(r)
    }
    if (this.loaded.has('person')) {
      const r = this.person.detect(frame, now)
      this.emit(r)
    }
  }

  processAudio(buffer: Float32Array, sampleRate: number): void {
    if (!this.loaded.has('sound')) return
    const r = this.sound.classify(buffer, sampleRate, Date.now())
    if (r) this.emit(r)
  }

  stopAll(): void {
    this.pose.stop()
    this.person.stop()
    this.sound.stop()
    this.loaded.clear()
  }

  private emit(r: MLResult): void {
    for (const h of this.handlers) h(r)
  }
}
