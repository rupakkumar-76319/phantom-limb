/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
/**
 * PoseDetector — MediaPipe Pose Landmarker (runs fully on-device).
 * Detects if a person is "down" (lying/fallen) by comparing
 * the vertical spread of key landmarks vs. their horizontal spread.
 */

import type { PoseResult } from './types.js'

// Landmark indices for MediaPipe Pose (33 landmarks)
const LEFT_HIP = 23
const RIGHT_HIP = 24
const LEFT_SHOULDER = 11
const RIGHT_SHOULDER = 12
const NOSE = 0

type Landmark = { x: number; y: number; z: number; visibility: number }

export class PoseDetector {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private landmarker: any = null
  private stopped = false

  async load(): Promise<void> {
    const mp = await import(
      /* @vite-ignore */
      // @ts-expect-error CDN ESM module, no types available
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/+esm'
    ) as { PoseLandmarker: unknown; FilesetResolver: unknown }
    const vision = await (mp.FilesetResolver as { forVisionTasks(url: string): Promise<unknown> })
      .forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm')
    this.landmarker = await (mp.PoseLandmarker as {
      createFromOptions(vision: unknown, opts: unknown): Promise<unknown>
    }).createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numPoses: 1,
    })
  }

  detect(frame: ImageBitmap, ts: number): PoseResult | null {
    if (!this.landmarker || this.stopped) return null
    const result = this.landmarker.detectForVideo(frame, ts) as { landmarks?: Landmark[][] }
    if (!result.landmarks?.length) return null
    const lm = result.landmarks[0] as Landmark[]

    return {
      type: 'pose',
      ts,
      landmarks: lm,
      isDown: this.checkIsDown(lm),
    }
  }

  stop(): void {
    this.stopped = true
    this.landmarker?.close()
  }

  private checkIsDown(lm: Landmark[]): boolean {
    const pts = [lm[NOSE], lm[LEFT_SHOULDER], lm[RIGHT_SHOULDER], lm[LEFT_HIP], lm[RIGHT_HIP]]
      .filter((p): p is Landmark => p !== undefined && p.visibility > 0.5)
    if (pts.length < 3) return false
    const ys = pts.map((p) => p.y)
    const xs = pts.map((p) => p.x)
    const yRange = Math.max(...ys) - Math.min(...ys)
    const xRange = Math.max(...xs) - Math.min(...xs)
    return yRange < xRange * 0.6
  }
}
