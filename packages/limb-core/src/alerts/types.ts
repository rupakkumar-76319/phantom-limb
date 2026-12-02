import type { MLResult } from '../ml/types.js'
import type { SensorEvent } from '../sensors/types.js'

export type AlertChannel = 'dashboard' | 'telegram' | 'sound'

export interface AlertRule {
  id: string
  name: string
  /** Returns true when this event should fire the alert */
  match(event: MLResult | SensorEvent): boolean
  cooldownMs: number
  channels: AlertChannel[]
}

export interface FiredAlert {
  ruleId: string
  ruleName: string
  ts: number
  /** 10-second clip of frames before the event */
  clip?: Blob
  channels: AlertChannel[]
}
