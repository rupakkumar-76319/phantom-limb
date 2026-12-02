export type SensorType = 'camera' | 'mic' | 'motion' | 'geo' | 'battery'

export interface SensorConfig {
  camera?: { width?: number; height?: number; facingMode?: 'user' | 'environment' }
  mic?: { sampleRate?: number }
  motion?: { intervalMs?: number }
  geo?: { highAccuracy?: boolean; intervalMs?: number }
  battery?: { intervalMs?: number }
}

export type SensorEvent =
  | { sensor: 'camera'; ts: number; frame: ImageBitmap }
  | { sensor: 'mic'; ts: number; rms: number; buffer: Float32Array }
  | { sensor: 'motion'; ts: number; ax: number; ay: number; az: number; alpha: number; beta: number; gamma: number }
  | { sensor: 'geo'; ts: number; lat: number; lng: number; accuracy: number; altitude: number | null }
  | { sensor: 'battery'; ts: number; level: number; charging: boolean; chargingTime: number; dischargingTime: number }

export interface SensorHandle {
  type: SensorType
  stop(): void
}
