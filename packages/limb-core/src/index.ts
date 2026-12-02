// Public API — apps import ONLY from this file, never from internal paths.

export { PairingHost } from './pairing/PairingHost.js'
export { PairingNode } from './pairing/PairingNode.js'
export { generateRoomCode, generateQRDataURL } from './pairing/codes.js'
export type { PairEvent, PeerInfo } from './pairing/types.js'

export { SensorRegistry } from './sensors/SensorRegistry.js'
export type { SensorEvent, SensorType, SensorConfig } from './sensors/types.js'

export { MLScheduler } from './ml/MLScheduler.js'
export type { MLResult, MLDetectionType, PoseResult, PersonResult, SoundResult } from './ml/types.js'

export { AlertEngine } from './alerts/AlertEngine.js'
export { ALL_BUILTIN_RULES, FALL_RULE, CRY_RULE, LOW_BATTERY_RULE } from './alerts/builtinRules.js'
export type { AlertRule, FiredAlert, AlertChannel } from './alerts/types.js'

export { PrivacyController } from './privacy/PrivacyController.js'
