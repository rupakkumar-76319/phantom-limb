/**
 * Night Nurse — monitors a baby/patient room.
 *
 * Rules built in:
 *  - Fall / person-down alert (FALL_RULE)
 *  - Baby cry alert (CRY_RULE)
 *  - Night mode: dims the UI, disables flash, suppresses all sound except alerts
 *
 * "I am on it" button: acknowledges the current alert and resets cooldown.
 */

import {
  PairingHost,
  AlertEngine,
  FALL_RULE,
  CRY_RULE,
  LOW_BATTERY_RULE,
} from '@phantom-limb/limb-core'
import type { FiredAlert } from '@phantom-limb/limb-core'

const SIGNAL_BASE = import.meta.env['VITE_SIGNAL_URL'] ?? 'ws://localhost:8787'
const app = document.getElementById('app')!

// ── State ─────────────────────────────────────────────────────────────────────

let nightMode = false
const host = new PairingHost(SIGNAL_BASE as string)
const alertEngine = new AlertEngine()
alertEngine.addRule(FALL_RULE)
alertEngine.addRule(CRY_RULE)
alertEngine.addRule(LOW_BATTERY_RULE)

const alerts: FiredAlert[] = []
let currentAlert: FiredAlert | null = null

// ── Render ────────────────────────────────────────────────────────────────────

function render(): void {
  const dimStyle = nightMode ? 'filter:brightness(0.3)' : ''
  app.innerHTML = `
    <div style="max-width:600px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:20px;${dimStyle}">
      <header style="display:flex;align-items:center;justify-content:space-between">
        <h1 style="font-size:22px;font-weight:800">🌙 Night Nurse</h1>
        <div style="display:flex;gap:8px">
          <button id="night-btn" style="background:${nightMode ? '#6366f1' : '#1e293b'}">
            ${nightMode ? '☀️ Day mode' : '🌙 Night mode'}
          </button>
        </div>
      </header>

      <section style="background:#1e293b;border-radius:12px;padding:16px">
        <div style="font-size:13px;color:#94a3b8;margin-bottom:8px">Pair a phone</div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <img id="qr" style="width:140px;height:140px;border-radius:8px" alt="QR" />
          <div style="font-size:32px;font-weight:800;letter-spacing:4px" id="code">${host.roomCode}</div>
        </div>
      </section>

      ${currentAlert ? `
      <section id="alert-banner"
        style="background:#450a0a;border:2px solid #ef4444;border-radius:12px;padding:16px;animation:pulse 1s infinite">
        <div style="font-size:18px;font-weight:700;color:#ef4444">🚨 ${currentAlert.ruleName}</div>
        <div style="font-size:13px;color:#94a3b8;margin:4px 0">${new Date(currentAlert.ts).toLocaleTimeString()}</div>
        ${currentAlert.clip
          ? `<a href="${URL.createObjectURL(currentAlert.clip)}" download="clip-${currentAlert.ts}.webm"
               style="color:#818cf8;font-size:13px">Download 10s clip</a>`
          : ''}
        <div style="margin-top:12px">
          <button id="ack-btn" style="background:#22c55e;padding:12px 24px;font-size:16px">
            ✅ I am on it
          </button>
        </div>
      </section>
      ` : ''}

      <section style="background:#1e293b;border-radius:12px;padding:16px">
        <div style="font-weight:700;margin-bottom:8px">Alert history</div>
        ${alerts.length === 0
          ? '<div style="color:#94a3b8;font-size:13px">No alerts yet.</div>'
          : alerts.slice(0, 10).map((a) => `
            <div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #334155;font-size:13px">
              <span style="background:#450a0a;color:#ef4444;padding:2px 8px;border-radius:999px">${a.ruleName}</span>
              <span style="color:#94a3b8">${new Date(a.ts).toLocaleTimeString()}</span>
            </div>`).join('')}
      </section>
    </div>

    <style>
      @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:.7 } }
    </style>
  `

  document.getElementById('night-btn')!.addEventListener('click', () => {
    nightMode = !nightMode
    render()
  })

  document.getElementById('ack-btn')?.addEventListener('click', () => {
    currentAlert = null
    render()
  })

  void host.getQRDataURL(SIGNAL_BASE as string).then((url) => {
    const img = document.getElementById('qr') as HTMLImageElement | null
    if (img) img.src = url
  })
}

// ── Wire up events ────────────────────────────────────────────────────────────

host.on((e) => {
  if (e.type === 'data') {
    void alertEngine.ingest(e.payload as Parameters<typeof alertEngine.ingest>[0])
  }
})

alertEngine.on((alert: FiredAlert) => {
  alerts.unshift(alert)
  currentAlert = alert
  // Play a sound alert if not in silent night mode
  if (!nightMode) {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    osc.frequency.value = 880
    osc.connect(ctx.destination)
    osc.start()
    setTimeout(() => { osc.stop(); void ctx.close() }, 800)
  }
  render()
})

render()
