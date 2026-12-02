/**
 * Dashboard — host view. Manages multiple node cards, QR pairing,
 * alert log, and the kill switch.
 */

import { injectGlobalStyles } from './styles.js'
import { NodeCard } from './NodeCard.js'
import { PairingHost } from '../pairing/PairingHost.js'
import { AlertEngine } from '../alerts/AlertEngine.js'
import { ALL_BUILTIN_RULES } from '../alerts/builtinRules.js'
import type { FiredAlert } from '../alerts/types.js'
import type { SensorEvent } from '../sensors/types.js'

const SIGNAL_BASE: string = import.meta.env.VITE_SIGNAL_URL ?? 'ws://localhost:8787'

export class Dashboard {
  private host: PairingHost
  private alertEngine = new AlertEngine()
  private cards: Map<string, NodeCard> = new Map()
  private el: HTMLElement

  constructor(container: HTMLElement) {
    injectGlobalStyles()
    this.el = container
    for (const rule of ALL_BUILTIN_RULES) this.alertEngine.addRule(rule)
    this.host = new PairingHost(SIGNAL_BASE)
    this.render()
    void this.showQR()
    this.listenToPairs()
  }

  private render(): void {
    this.el.innerHTML = `
      <div style="max-width:900px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:24px">
        <header style="display:flex;align-items:center;justify-content:space-between">
          <h1 style="font-size:24px;font-weight:800">👻 Phantom Limb</h1>
          <button class="danger" id="kill-btn">Kill Switch</button>
        </header>
        <section class="card" id="pair-section">
          <h2 style="font-size:16px;font-weight:700">Add a node</h2>
          <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
            <img id="qr-img" alt="Pair QR" style="width:160px;height:160px;border-radius:8px" />
            <div>
              <div style="font-size:13px;color:var(--text2)">Room code</div>
              <div id="room-code" style="font-size:36px;font-weight:800;letter-spacing:4px"></div>
              <div style="font-size:12px;color:var(--text2);margin-top:4px">
                Open <strong>${location.origin}/node</strong> on the phone and enter this code, or scan the QR.
              </div>
            </div>
          </div>
        </section>
        <section id="nodes-section" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px"></section>
        <section class="card" id="alert-log">
          <h2 style="font-size:16px;font-weight:700">Alert log</h2>
          <div id="alert-list" style="display:flex;flex-direction:column;gap:6px"></div>
        </section>
      </div>
    `

    this.el.querySelector('#room-code')!.textContent = this.host.roomCode

    this.el.querySelector('#kill-btn')!.addEventListener('click', () => {
      if (confirm('Kill switch: stop all sensors and purge all clips?')) {
        this.host.close()
        location.reload()
      }
    })
  }

  private async showQR(): Promise<void> {
    const dataUrl = await this.host.getQRDataURL(SIGNAL_BASE)
    const img = this.el.querySelector<HTMLImageElement>('#qr-img')
    if (img) img.src = dataUrl
  }

  private listenToPairs(): void {
    this.host.on((e) => {
      if (e.type === 'connected') {
        const card = new NodeCard({
          peerId: e.peerId,
          name: `Node ${this.cards.size + 1}`,
          status: 'connected',
          alerts: [],
        })
        this.cards.set(e.peerId, card)
        this.el.querySelector('#nodes-section')!.appendChild(card.el)
      } else if (e.type === 'disconnected' || e.type === 'offline-alarm') {
        this.cards.get(e.peerId)?.applyPairEvent(e)
      } else if (e.type === 'data') {
        const card = this.cards.get(e.peerId)
        if (!card) return
        const payload = e.payload as SensorEvent
        card.applySensorEvent(payload)
        void this.alertEngine.ingest(payload).then(() => undefined)
      }
    })

    this.alertEngine.on((alert: FiredAlert) => {
      // Update the relevant card
      for (const card of this.cards.values()) card.applyAlert(alert)
      this.appendAlertLog(alert)
    })
  }

  private appendAlertLog(alert: FiredAlert): void {
    const list = this.el.querySelector('#alert-list')!
    const row = document.createElement('div')
    row.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:13px'
    row.innerHTML = `
      <span class="pill red">🚨 ${alert.ruleName}</span>
      <span style="color:var(--text2)">${new Date(alert.ts).toLocaleTimeString()}</span>
      ${alert.clip ? `<a href="${URL.createObjectURL(alert.clip)}" download="clip-${alert.ts}.webm" style="color:var(--accent)">Download clip</a>` : ''}
    `
    list.prepend(row)
  }
}
