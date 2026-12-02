/**
 * SoundDetector — MediaPipe Audio Classifier.
 * Detects baby cry, glass breaking, speech, etc. on-device.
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

export class SoundDetector {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private classifier: any = null
  private stopped = false

  async load(): Promise<void> {
    const { AudioClassifier, FilesetResolver } = await import(
      /* @vite-ignore */
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@0.10.9/+esm'
    )
    const audio = await FilesetResolver.forAudioTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-audio@0.10.9/wasm'
    )
    this.classifier = await AudioClassifier.createFromOptions(audio, {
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
    const result = this.classifier.classify(buffer, sampleRate)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const classifications = result.classifications as Array<{
      categories: Array<{ categoryName: string; score: number }>
    }>
    const top = classifications
      .flatMap((c) => c.categories)
      .filter((c) => INTERESTING_LABELS.has(c.categoryName))
      .sort((a, b) => b.score - a.score)[0]

    if (!top) return null
    return { type: 'sound', ts, label: top.categoryName, score: top.score }
  }

  stop(): void {
    this.stopped = true
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.classifier?.close()
  }
}
