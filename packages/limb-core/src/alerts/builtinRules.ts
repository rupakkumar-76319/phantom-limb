/**
 * Built-in alert rules used by Night Nurse and Watchtower.
 * Apps can add more rules via AlertEngine.addRule().
 */

import type { AlertRule } from './types.js'
import type { MLResult } from '../ml/types.js'

export const FALL_RULE: AlertRule = {
  id: 'fall',
  name: 'Fall / Person Down',
  cooldownMs: 30_000,
  channels: ['dashboard', 'telegram'],
  match(event) {
    return event.sensor === undefined && (event as MLResult).type === 'pose' &&
      (event as Extract<MLResult, { type: 'pose' }>).isDown
  },
}

export const CRY_RULE: AlertRule = {
  id: 'cry',
  name: 'Baby Cry',
  cooldownMs: 60_000,
  channels: ['dashboard', 'telegram'],
  match(event) {
    if ((event as MLResult).type !== 'sound') return false
    const e = event as Extract<MLResult, { type: 'sound' }>
    return e.label.toLowerCase().includes('cry') || e.label.toLowerCase().includes('infant')
  },
}

export const LOW_BATTERY_RULE: AlertRule = {
  id: 'low-battery',
  name: 'Node Battery Low',
  cooldownMs: 300_000, // 5 min
  channels: ['dashboard'],
  match(event) {
    // SensorEvent has a `sensor` field
    const e = event as { sensor?: string; level?: number }
    return e.sensor === 'battery' && (e.level ?? 1) < 0.15
  },
}

export const ALL_BUILTIN_RULES = [FALL_RULE, CRY_RULE, LOW_BATTERY_RULE]
