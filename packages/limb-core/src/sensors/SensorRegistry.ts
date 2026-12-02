/**
 * SensorRegistry — starts/stops sensors and routes their events.
 * Each sensor can be enabled/disabled independently.
 */

import { CameraSensor } from './CameraSensor.js'
import { MicSensor } from './MicSensor.js'
import { MotionSensor } from './MotionSensor.js'
import { GeoSensor } from './GeoSensor.js'
import { BatterySensor } from './BatterySensor.js'
import type { SensorEvent, SensorType, SensorConfig } from './types.js'

type EventHandler = (e: SensorEvent) => void

export class SensorRegistry {
  private camera = new CameraSensor()
  private mic = new MicSensor()
  private motion = new MotionSensor()
  private geo = new GeoSensor()
  private battery = new BatterySensor()
  private handlers: EventHandler[] = []
  private active: Set<SensorType> = new Set()

  on(handler: EventHandler): () => void {
    this.handlers.push(handler)
    return () => { this.handlers = this.handlers.filter((h) => h !== handler) }
  }

  async enable(type: SensorType, config: SensorConfig = {}): Promise<void> {
    if (this.active.has(type)) return
    const emit = (e: SensorEvent) => this.handlers.forEach((h) => h(e))
    switch (type) {
      case 'camera': await this.camera.start(config.camera, emit); break
      case 'mic':    await this.mic.start(config.mic, emit); break
      case 'motion': await this.motion.start(config.motion, emit); break
      case 'geo':    await this.geo.start(config.geo, emit); break
      case 'battery': await this.battery.start(config.battery, emit); break
    }
    this.active.add(type)
  }

  disable(type: SensorType): void {
    if (!this.active.has(type)) return
    switch (type) {
      case 'camera': this.camera.stop(); break
      case 'mic':    this.mic.stop(); break
      case 'motion': this.motion.stop(); break
      case 'geo':    this.geo.stop(); break
      case 'battery': this.battery.stop(); break
    }
    this.active.delete(type)
  }

  stopAll(): void {
    for (const type of [...this.active]) this.disable(type)
  }

  isActive(type: SensorType): boolean {
    return this.active.has(type)
  }

  getCameraStream(): MediaStream | null {
    return this.camera.getStream()
  }
}
