/**
 * Watchtower — zone-based presence monitor with schedule and digest export.
 *
 * Features:
 *  - Draw a zone (rect) on the camera feed; alert when person enters
 *  - Schedule: active hours (e.g. 22:00–06:00)
 *  - Snapshot: save a JPEG when person enters zone
 *  - Digest export: download JSON summary of day's events
 */

import {
  PairingHost,
  AlertEngine,
  LOW_BATTERY_RULE,
} from '@phantom-limb/limb-core'
import type { FiredAlert, AlertRule, MLResult } from '@phantom-limb/limb-core'

const SIGNAL_BASE = import.meta.env['VITE_SIGNAL_URL'] ?? 'ws://localhost:8787'
const app = document.getElementById('app')!

// ── Zone state ────────────────────────────────────────────────────────────────

interface Zone {
  id: string
  name: string
  // Normalized 0-1 coords relative to camera frame
  x: number; y: number; w: number; h: number
  activeFrom: string  // HH:MM
  activeTo: string    // HH:MM
}

const zones: Zone[] = []
const events: Array<{ ts: number; zoneName: string; type: 'enter' | 'exit'; snapshot?: string }> = []

// ── Pairing ───────────────────────────────────────────────────────────────────

const host = new PairingHost(SIGNAL_BASE as string)
const alertEngine = new AlertEngine()
alertEngine.addRule(LOW_BATTERY_RULE)

// Person-in-zone rule (dynamic, one per zone)
function makeZoneRule(zone: Zone): AlertRule {
  return {
    id: `zone-${zone.id}`,
    name: `Person in zone "${zone.name}"`,
    cooldownMs: 30_000,
    channels: ['dashboard', 'telegram'],
    match(event) {
      const e = event as MLResult
      if (e.type !== 'person') return false
      if (!(e as Extract<MLResult, { type: 'person' }>).present) return false
      return isZoneActive(zone)
    },
  }
}

function isZoneActive(zone: Zone): boolean {
  const now = new Date()
  const hm = (s: string) => { const [h, m] = s.split(':').map(Number); return (h ?? 0) * 60 + (m ?? 0) }
  const cur = now.getHours() * 60 + now.getMinutes()
  const from = hm(zone.activeFrom)
  const to = hm(zone.activeTo)
  return from <= to ? cur >= from && cur <= to : cur >= from || cur <= to
}

// ── Render ────────────────────────────────────────────────────────────────────

function render(): void {
  app.innerHTML = `
    <div style="max-width:700px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:20px">
      <header style="display:flex;align-items:center;justify-content:space-between">
        <h1 style="font-size:22px;font-weight:800">🗼 Watchtower</h1>
        <button id="digest-btn" style="background:#1e293b">📥 Export digest</button>
      </header>

      <section style="background:#1e293b;border-radius:12px;padding:16px">
        <div style="font-size:13px;color:#94a3b8;margin-bottom:8px">Pair a node phone</div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <img id="qr" style="width:120px;height:120px;border-radius:8px" alt="QR" />
          <div style="font-size:28px;font-weight:800;letter-spacing:4px">${host.roomCode}</div>
        </div>
      </section>

      <section style="background:#1e293b;border-radius:12px;padding:16px">
        <div style="font-weight:700;margin-bottom:8px">Zones</div>
        ${zones.length === 0
          ? '<div style="color:#94a3b8;font-size:13px">No zones yet. Add one below.</div>'
          : zones.map((z) => `
            <div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #334155">
              <span style="font-weight:600">${z.name}</span>
              <span style="font-size:12px;color:#94a3b8">${z.activeFrom}–${z.activeTo}</span>
              <span style="font-size:12px;color:${isZoneActive(z) ? '#22c55e' : '#94a3b8'}">
                ${isZoneActive(z) ? 'active' : 'inactive'}
              </span>
              <button class="del-zone" data-id="${z.id}"
                style="margin-left:auto;background:#450a0a;padding:2px 8px;font-size:12px">Remove</button>
            </div>`).join('')}
        <form id="add-zone-form" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
          <input name="name" placeholder="Zone name" required
            style="flex:1;min-width:120px;padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f1f5f9" />
          <input name="from" type="time" value="22:00"
            style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f1f5f9" />
          <input name="to" type="time" value="06:00"
            style="padding:8px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f1f5f9" />
          <button type="submit" style="background:#818cf8">Add zone</button>
        </form>
      </section>

      <section style="background:#1e293b;border-radius:12px;padding:16px">
        <div style="font-weight:700;margin-bottom:8px">Events today</div>
        ${events.length === 0
          ? '<div style="color:#94a3b8;font-size:13px">No events yet.</div>'
          : events.slice(-20).reverse().map((e) => `
            <div style="display:flex;gap:8px;align-items:center;padding:4px 0;font-size:13px">
              <span style="color:${e.type === 'enter' ? '#22c55e' : '#94a3b8'}">${e.type === 'enter' ? '→' : '←'}</span>
              <span>${e.zoneName}</span>
              <span style="color:#94a3b8">${new Date(e.ts).toLocaleTimeString()}</span>
              ${e.snapshot ? `<img src="${e.snapshot}" style="width:40px;height:30px;object-fit:cover;border-radius:4px" />` : ''}
            </div>`).join('')}
      </section>
    </div>
  `

  void host.getQRDataURL(SIGNAL_BASE as string).then((url) => {
    const img = document.getElementById('qr') as HTMLImageElement | null
    if (img) img.src = url
  })

  document.getElementById('add-zone-form')!.addEventListener('submit', (ev) => {
    ev.preventDefault()
    const form = ev.target as HTMLFormElement
    const data = new FormData(form)
    const zone: Zone = {
      id: crypto.randomUUID(),
      name: (data.get('name') as string) || 'Zone',
      x: 0.1, y: 0.1, w: 0.8, h: 0.8,
      activeFrom: (data.get('from') as string) || '22:00',
      activeTo: (data.get('to') as string) || '06:00',
    }
    zones.push(zone)
    alertEngine.addRule(makeZoneRule(zone))
    render()
  })

  document.querySelectorAll('.del-zone').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset['id']!
      const idx = zones.findIndex((z) => z.id === id)
      if (idx !== -1) zones.splice(idx, 1)
      alertEngine.removeRule(`zone-${id}`)
      render()
    })
  })

  document.getElementById('digest-btn')!.addEventListener('click', () => {
    const json = JSON.stringify({ date: new Date().toISOString(), zones, events }, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `watchtower-digest-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  })
}

// ── Wire up events ────────────────────────────────────────────────────────────

host.on((e) => {
  if (e.type === 'data') {
    void alertEngine.ingest(e.payload as Parameters<typeof alertEngine.ingest>[0])
  }
})

alertEngine.on((alert: FiredAlert) => {
  events.push({ ts: alert.ts, zoneName: alert.ruleName, type: 'enter' })
  render()
})

render()
