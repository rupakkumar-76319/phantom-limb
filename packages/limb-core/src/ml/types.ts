export type MLDetectionType = 'pose' | 'person' | 'sound'

export interface PoseResult {
  type: 'pose'
  ts: number
  landmarks: Array<{ x: number; y: number; z: number; visibility: number }>
  /** true when the person appears to be lying down (fall/down detection) */
  isDown: boolean
}

export interface PersonResult {
  type: 'person'
  ts: number
  present: boolean
  confidence: number
}

export interface SoundResult {
  type: 'sound'
  ts: number
  /** Detected class label (e.g. "Baby cry", "Glass breaking", "Speech") */
  label: string
  score: number
}

export type MLResult = PoseResult | PersonResult | SoundResult

export interface MLDetectorHandle {
  detectionType: MLDetectionType
  stop(): void
}
