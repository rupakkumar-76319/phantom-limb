/**
 * PrivacyController — indicator dot, live-view auto-stop,
 * clip purge, and kill switch.
 *
 * Rules:
 *  - The indicator dot is always visible when any sensor is active.
 *  - Live camera view auto-stops after LIVE_VIEW_TIMEOUT_MS of inactivity.
 *  - Kill switch stops ALL sensors and purges ALL stored clips immediately.
 *  - Purge clears the clip store from IndexedDB.
 */

import { openDB } from 'idb'
import type { SensorRegistry } from '../sensors/SensorRegistry.js'

const LIVE_VIEW_TIMEOUT_MS = 5 * 60 * 1000 // 5 minutes
const CLIP_STORE = 'phantom-clips'
const DB_NAME = 'phantom-limb'
const DB_VERSION = 1

export class PrivacyController {
  private indicator: HTMLElement | null = null
  private liveViewTimer: ReturnType<typeof setTimeout> | null = null
  private onLiveViewStop: (() => void) | null = null

  constructor(private readonly sensors: SensorRegistry) {}

  /** Inject the indicator dot into a container element */
  attachIndicator(container: HTMLElement): void {
    if (this.indicator) return
    const dot = document.createElement('div')
    dot.id = 'privacy-indicator'
    dot.style.cssText = `
      position: fixed; top: 12px; right: 12px; z-index: 9999;
      width: 10px; height: 10px; border-radius: 50%;
      background: #22c55e; box-shadow: 0 0 6px #22c55e;
      display: none;
    `
    dot.title = 'Sensors active'
    container.appendChild(dot)
    this.indicator = dot
    this.updateIndicator()
  }

  updateIndicator(): void {
    if (!this.indicator) return
    const anyActive =
      this.sensors.isActive('camera') ||
      this.sensors.isActive('mic') ||
      this.sensors.isActive('motion') ||
      this.sensors.isActive('geo') ||
      this.sensors.isActive('battery')
    this.indicator.style.display = anyActive ? 'block' : 'none'
  }

  /** Call when the user opens the live camera view */
  startLiveViewTimer(onStop: () => void): void {
    this.onLiveViewStop = onStop
    this.resetLiveViewTimer()
  }

  /** Call on any user interaction with the live view */
  resetLiveViewTimer(): void {
    if (this.liveViewTimer) clearTimeout(this.liveViewTimer)
    this.liveViewTimer = setTimeout(() => {
      this.onLiveViewStop?.()
      this.liveViewTimer = null
    }, LIVE_VIEW_TIMEOUT_MS)
  }

  stopLiveViewTimer(): void {
    if (this.liveViewTimer) {
      clearTimeout(this.liveViewTimer)
      this.liveViewTimer = null
    }
  }

  /** Save a clip blob to IndexedDB */
  async saveClip(key: string, blob: Blob): Promise<void> {
    const db = await this.openDB()
    await db.put(CLIP_STORE, blob, key)
  }

  /** Get all stored clip keys */
  async listClips(): Promise<string[]> {
    const db = await this.openDB()
    return (await db.getAllKeys(CLIP_STORE)) as string[]
  }

  /** Delete a single clip */
  async deleteClip(key: string): Promise<void> {
    const db = await this.openDB()
    await db.delete(CLIP_STORE, key)
  }

  /** Purge ALL clips from IndexedDB */
  async purgeAllClips(): Promise<void> {
    const db = await this.openDB()
    await db.clear(CLIP_STORE)
  }

  /**
   * Kill switch — stops all sensors, purges all clips, clears the indicator.
   */
  async killSwitch(): Promise<void> {
    this.sensors.stopAll()
    this.updateIndicator()
    this.stopLiveViewTimer()
    await this.purgeAllClips()
  }

  private async openDB() {
    return openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(CLIP_STORE)) {
          db.createObjectStore(CLIP_STORE)
        }
      },
    })
  }
}
