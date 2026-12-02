/**
 * Playground — raw event viewer for development.
 * Pairs a node and shows every event as pretty-printed JSON.
 */

import { injectGlobalStyles } from './styles.js'
import { PairingHost } from '../pairing/PairingHost.js'

const SIGNAL_BASE = import.meta.env['VITE_SIGNAL_URL'] ?? 'ws://localhost:8787'
const MAX_EVENTS = 200

export class Playground {
  private host: PairingHost
  private events: unknown[] = []

  constructor(private readonly container: HTMLElement) {
    injectGlobalStyles()
    this.host = new PairingHost(SIGNAL_BASE as string)
    this.render()
    void this.showQR()
    this.host.on((e) => {
      this.events.unshift(e)
      if (this.events.length > MAX_EVENTS) this.events.pop()
      this.renderEvents()
    })
  }

  private render(): void {
    this.container.innerHTML = `
      <div style="max-width:900px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:16px">
        <h1 style="font-size:20px;font-weight:800">👻 Playground — raw events</h1>
        <div class="card" style="display:flex;gap:16px;align-items:center">
          <img id="qr" style="width:120px;height:120px;border-radius:8px" alt="QR" />
          <div>
            <div style="font-size:12px;color:var(--text2)">Room code</div>
            <div style="font-size:28px;font-weight:800;letter-spacing:4px" id="code"></div>
          </div>
          <button id="clear-btn" class="ghost">Clear</button>
        </div>
        <pre id="event-log"
          style="background:var(--bg2);padding:16px;border-radius:var(--radius);
                 overflow-y:auto;max-height:60vh;font-size:12px;line-height:1.6;
                 white-space:pre-wrap;word-break:break-all"></pre>
      </div>
    `
    this.container.querySelector('#code')!.textContent = this.host.roomCode
    this.container.querySelector('#clear-btn')!.addEventListener('click', () => {
      this.events = []
      this.renderEvents()
    })
  }

  private async showQR(): Promise<void> {
    const url = await this.host.getQRDataURL(SIGNAL_BASE as string)
    const img = this.container.querySelector<HTMLImageElement>('#qr')
    if (img) img.src = url
  }

  private renderEvents(): void {
    const log = this.container.querySelector('#event-log')!
    log.textContent = this.events.map((e) => JSON.stringify(e, null, 2)).join('\n---\n')
  }
}
