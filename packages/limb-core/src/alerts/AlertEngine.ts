/**
 * AlertEngine — evaluates rules against incoming events,
 * enforces per-rule cooldowns, captures clips, dispatches to channels.
 */

import { ClipBuffer } from './ClipBuffer.js'
import type { AlertRule, FiredAlert, AlertChannel } from './types.js'
import type { MLResult } from '../ml/types.js'
import type { SensorEvent } from '../sensors/types.js'

export class AlertEngine {
  private rules: AlertRule[] = []
  private lastFired: Map<string, number> = new Map()
  private listeners: ((alert: FiredAlert) => void)[] = []
  private clipBuffer = new ClipBuffer()
  private channelHandlers: Map<AlertChannel, (alert: FiredAlert) => void | Promise<void>> = new Map()

  addRule(rule: AlertRule): void {
    this.rules.push(rule)
  }

  removeRule(id: string): void {
    this.rules = this.rules.filter((r) => r.id !== id)
  }

  registerChannel(channel: AlertChannel, handler: (alert: FiredAlert) => void | Promise<void>): void {
    this.channelHandlers.set(channel, handler)
  }

  on(listener: (alert: FiredAlert) => void): () => void {
    this.listeners.push(listener)
    return () => { this.listeners = this.listeners.filter((l) => l !== listener) }
  }

  /** Feed a camera frame into the clip buffer */
  feedFrame(frame: ImageBitmap): void {
    this.clipBuffer.push(frame)
  }

  /** Feed an ML or sensor event; evaluate rules */
  async ingest(event: MLResult | SensorEvent): Promise<void> {
    const now = Date.now()
    for (const rule of this.rules) {
      if (!rule.match(event)) continue
      const last = this.lastFired.get(rule.id) ?? 0
      if (now - last < rule.cooldownMs) continue
      this.lastFired.set(rule.id, now)

      const clip = await this.clipBuffer.capture()
      const fired: FiredAlert = {
        ruleId: rule.id,
        ruleName: rule.name,
        ts: now,
        clip,
        channels: rule.channels,
      }

      for (const ch of rule.channels) {
        const handler = this.channelHandlers.get(ch)
        if (handler) await handler(fired)
      }

      for (const l of this.listeners) l(fired)
    }
  }
}
