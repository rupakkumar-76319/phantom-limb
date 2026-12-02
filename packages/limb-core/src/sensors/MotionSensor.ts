import type { SensorEvent, SensorConfig } from './types.js'

export class MotionSensor {
  private accelHandler: ((e: DeviceMotionEvent) => void) | null = null
  private orientHandler: ((e: DeviceOrientationEvent) => void) | null = null
  private latest: Partial<SensorEvent & { sensor: 'motion' }> = {}
  private intervalId = 0

  async start(
    config: SensorConfig['motion'] = {},
    onSample: (e: SensorEvent & { sensor: 'motion' }) => void
  ): Promise<void> {
    // iOS 13+ requires permission
    if (typeof (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function') {
      const perm = await (DeviceMotionEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission()
      if (perm !== 'granted') throw new Error('Motion permission denied')
    }

    this.accelHandler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity
      this.latest.ax = a?.x ?? 0
      this.latest.ay = a?.y ?? 0
      this.latest.az = a?.z ?? 0
    }
    this.orientHandler = (e: DeviceOrientationEvent) => {
      this.latest.alpha = e.alpha ?? 0
      this.latest.beta = e.beta ?? 0
      this.latest.gamma = e.gamma ?? 0
    }

    window.addEventListener('devicemotion', this.accelHandler)
    window.addEventListener('deviceorientation', this.orientHandler)

    const intervalMs = config.intervalMs ?? 100
    this.intervalId = window.setInterval(() => {
      const l = this.latest
      if (l.ax !== undefined) {
        onSample({
          sensor: 'motion',
          ts: Date.now(),
          ax: l.ax ?? 0,
          ay: l.ay ?? 0,
          az: l.az ?? 0,
          alpha: l.alpha ?? 0,
          beta: l.beta ?? 0,
          gamma: l.gamma ?? 0,
        })
      }
    }, intervalMs)
  }

  stop(): void {
    clearInterval(this.intervalId)
    if (this.accelHandler) window.removeEventListener('devicemotion', this.accelHandler)
    if (this.orientHandler) window.removeEventListener('deviceorientation', this.orientHandler)
  }
}
