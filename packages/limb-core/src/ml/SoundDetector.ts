/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
/**
 * SoundDetector — MediaPipe Audio Classifier (YAMNet, on-device).
 */

import type { SoundResult } from './types.js'

const INTERESTING_LABELS = new Set([
  'Baby cry, infant cry',
  'Crying, sobbing',
  'Glass',
  'Breaking',
  'Speech',
  'Shout',
  'Screaming',
  'Alarm',
  'Smoke detector, smoke alarm',
  'Dog',
  'Animal',
])

type Category = { categoryName: string; score: number }
type Classification = { categories: Category[] }

export class SoundDetector {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private classifier: any = null
  private stopped = false

  async load(): Promise<void> {
    const mp = await import(
      /* @vite-ignore */
      // @ts-expect-error CDN ESM module, no types available
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@0.10.9/+esm'
    ) as { AudioClassifier: unknown; FilesetResolver: unknown }
    const audio = await (mp.FilesetResolver as { forAudioTasks(url: string): Promise<unknown> })
      .forAudioTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@0.10.9/wasm')
    this.classifier = await (mp.AudioClassifier as {
      createFromOptions(audio: unknown, opts: unknown): Promise<unknown>
    }).createFromOptions(audio, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite',
      },
      maxResults: 5,
      scoreThreshold: 0.3,
    })
  }

  classify(buffer: Float32Array, sampleRate: number, ts: number): SoundResult | null {
    if (!this.classifier || this.stopped) return null
    const result = this.classifier.classify(buffer, sampleRate) as { classifications: Classification[] }
    const top = result.classifications
      .flatMap((c) => c.categories)
      .filter((c) => INTERESTING_LABELS.has(c.categoryName))
      .sort((a, b) => b.score - a.score)[0]

    if (!top) return null
    return { type: 'sound', ts, label: top.categoryName, score: top.score }
  }

  stop(): void {
    this.stopped = true
    this.classifier?.close()
  }
}
