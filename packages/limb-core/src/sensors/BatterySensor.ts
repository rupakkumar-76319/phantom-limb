import type { SensorEvent, SensorConfig } from './types.js'

type BatteryManager = {
  level: number
  charging: boolean
  chargingTime: number
  dischargingTime: number
  addEventListener(event: string, cb: () => void): void
  removeEventListener(event: string, cb: () => void): void
}

declare global {
  interface Navigator {
    getBattery?(): Promise<BatteryManager>
  }
}

export class BatterySensor {
  private battery: BatteryManager | null = null
  private cb: (() => void) | null = null
  private intervalId = 0

  async start(
    config: SensorConfig['battery'] = {},
    onSample: (e: SensorEvent & { sensor: 'battery' }) => void
  ): Promise<void> {
    if (!navigator.getBattery) throw new Error('Battery API not available')
    this.battery = await navigator.getBattery()

    const emit = () => {
      if (!this.battery) return
      onSample({
        sensor: 'battery',
        ts: Date.now(),
        level: this.battery.level,
        charging: this.battery.charging,
        chargingTime: this.battery.chargingTime,
        dischargingTime: this.battery.dischargingTime,
      })
    }

    this.cb = emit
    this.battery.addEventListener('levelchange', emit)
    this.battery.addEventListener('chargingchange', emit)
    emit() // emit immediately

    // Also poll at interval as fallback
    this.intervalId = window.setInterval(emit, config.intervalMs ?? 30_000)
  }

  stop(): void {
    clearInterval(this.intervalId)
    if (this.battery && this.cb) {
      this.battery.removeEventListener('levelchange', this.cb)
      this.battery.removeEventListener('chargingchange', this.cb)
    }
    this.battery = null
  }
}
