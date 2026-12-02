import type { SensorEvent, SensorConfig } from './types.js'

export class GeoSensor {
  private watchId: number | null = null
  private intervalId = 0

  start(
    config: SensorConfig['geo'] = {},
    onSample: (e: SensorEvent & { sensor: 'geo' }) => void
  ): void {
    if (!navigator.geolocation) throw new Error('Geolocation not available')

    const emit = (pos: GeolocationPosition) => {
      onSample({
        sensor: 'geo',
        ts: Date.now(),
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        altitude: pos.coords.altitude,
      })
    }

    this.watchId = navigator.geolocation.watchPosition(emit, (err) => {
      console.error('Geo error', err.message)
    }, {
      enableHighAccuracy: config.highAccuracy ?? true,
      maximumAge: config.intervalMs ?? 5000,
    })
  }

  stop(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId)
      this.watchId = null
    }
    clearInterval(this.intervalId)
  }
}
