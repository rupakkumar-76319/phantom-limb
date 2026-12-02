/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
/**
 * PersonDetector — MediaPipe Object Detector scoped to "person" class.
 */

import type { PersonResult } from './types.js'

type Detection = { categories: Array<{ score: number }> }

export class PersonDetector {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private detector: any = null
  private stopped = false

  async load(): Promise<void> {
    const mp = await import(
      /* @vite-ignore */
      // @ts-expect-error CDN ESM module, no types available
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/+esm'
    ) as { ObjectDetector: unknown; FilesetResolver: unknown }
    const vision = await (mp.FilesetResolver as { forVisionTasks(url: string): Promise<unknown> })
      .forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm')
    this.detector = await (mp.ObjectDetector as {
      createFromOptions(vision: unknown, opts: unknown): Promise<unknown>
    }).createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      scoreThreshold: 0.5,
      categoryAllowlist: ['person'],
    })
  }

  detect(frame: ImageBitmap, ts: number): PersonResult {
    if (!this.detector || this.stopped) {
      return { type: 'person', ts, present: false, confidence: 0 }
    }
    const result = this.detector.detectForVideo(frame, ts) as { detections: Detection[] }
    const best = result.detections
      .flatMap((d) => d.categories)
      .sort((a, b) => b.score - a.score)[0]

    return {
      type: 'person',
      ts,
      present: (best?.score ?? 0) > 0.5,
      confidence: best?.score ?? 0,
    }
  }

  stop(): void {
    this.stopped = true
    this.detector?.close()
  }
}
