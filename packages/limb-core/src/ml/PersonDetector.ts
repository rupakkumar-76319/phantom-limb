/**
 * PersonDetector — MediaPipe Object Detector scoped to "person" class.
 * Lighter than full pose; used for zone presence checks in Watchtower.
 */

import type { PersonResult } from './types.js'

export class PersonDetector {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private detector: any = null
  private stopped = false

  async load(): Promise<void> {
    const { ObjectDetector, FilesetResolver } = await import(
      /* @vite-ignore */
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/+esm'
    )
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm'
    )
    this.detector = await ObjectDetector.createFromOptions(vision, {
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
    const result = this.detector.detectForVideo(frame, ts)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const detections = result.detections as Array<{ categories: Array<{ score: number }> }>
    const best = detections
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.detector?.close()
  }
}
