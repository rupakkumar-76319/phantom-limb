/**
 * NodeCard — renders one connected phone node in the dashboard.
 * Shows: name, connection status, battery, motion activity, alert history.
 */

import type { PairEvent } from '../pairing/types.js'
import type { SensorEvent } from '../sensors/types.js'
import type { FiredAlert } from '../alerts/types.js'

export interface NodeCardData {
  peerId: string
  name: string
  status: 'connected' | 'disconnected' | 'offline-alarm'
  battery?: { level: number; charging: boolean }
  lastMotion?: number
  alerts: FiredAlert[]
}

export class NodeCard {
  readonly el: HTMLElement
  private data: NodeCardData

  constructor(data: NodeCardData) {
    this.data = data
    this.el = document.createElement('div')
    this.el.className = 'card node-card'
    this.render()
  }

  update(patch: Partial<NodeCardData>): void {
    this.data = { ...this.data, ...patch }
    this.render()
  }

  applyPairEvent(e: PairEvent): void {
    if (e.type === 'connected') this.update({ status: 'connected' })
    else if (e.type === 'disconnected') this.update({ status: 'disconnected' })
    else if (e.type === 'offline-alarm') this.update({ status: 'offline-alarm' })
  }

  applySensorEvent(e: SensorEvent): void {
    if (e.sensor === 'battery') {
      this.update({ battery: { level: e.level, charging: e.charging } })
    } else if (e.sensor === 'motion') {
      this.update({ lastMotion: e.ts })
    }
  }

  applyAlert(alert: FiredAlert): void {
    this.update({ alerts: [alert, ...this.data.alerts].slice(0, 10) })
  }

  private render(): void {
    const { name, status, battery, lastMotion, alerts } = this.data
    const statusColor = status === 'connected' ? 'green' : status === 'offline-alarm' ? 'yellow' : 'red'
    const statusLabel = status === 'offline-alarm' ? 'offline alarm' : status

    const batteryHtml = battery
      ? `<span class="pill ${battery.level < 0.15 ? 'red' : 'green'}">
           🔋 ${Math.round(battery.level * 100)}%${battery.charging ? ' ⚡' : ''}
         </span>`
      : ''

    const motionHtml = lastMotion
      ? `<span class="pill gray">motion ${new Date(lastMotion).toLocaleTimeString()}</span>`
      : ''

    const alertsHtml = alerts.length
      ? `<div class="alert-list">${alerts
          .slice(0, 3)
          .map((a) => `<div class="alert-row">🚨 ${a.ruleName} · ${new Date(a.ts).toLocaleTimeString()}</div>`)
          .join('')}</div>`
      : ''

    this.el.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-weight:700">${name}</span>
        <span class="pill ${statusColor}">${statusLabel}</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${batteryHtml}${motionHtml}</div>
      ${alertsHtml}
    `
  }
}
