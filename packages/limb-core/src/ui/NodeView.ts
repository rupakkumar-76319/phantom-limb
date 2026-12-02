/**
 * NodeView — runs on the phone.
 * Joins the room from URL params, starts sensors, streams events to host.
 */

import { injectGlobalStyles } from './styles.js'
import { PairingNode } from '../pairing/PairingNode.js'
import { SensorRegistry } from '../sensors/SensorRegistry.js'
import { MLScheduler } from '../ml/MLScheduler.js'
import { PrivacyController } from '../privacy/PrivacyController.js'
import type { SensorEvent } from '../sensors/types.js'
import type { MLResult } from '../ml/types.js'

export class NodeView {
  private sensors = new SensorRegistry()
  private ml = new MLScheduler()
  private node: PairingNode | null = null
  private privacy: PrivacyController

  constructor(private readonly container: HTMLElement) {
    injectGlobalStyles()
    this.privacy = new PrivacyController(this.sensors)
    this.privacy.attachIndicator(document.body)
    this.render()
    void this.boot()
  }

  private render(): void {
    this.container.innerHTML = `
      <div style="max-width:480px;margin:0 auto;padding:24px;display:flex;flex-direction:column;gap:16px">
        <h1 style="font-size:20px;font-weight:800">👻 Phantom Limb — Node</h1>
        <div class="card" id="status-card">
          <div id="conn-status" class="pill gray">Connecting…</div>
          <div id="room-label" style="font-size:13px;color:var(--text2)"></div>
        </div>
        <div class="card" id="sensor-card">
          <div style="font-weight:700;margin-bottom:4px">Active sensors</div>
          <div id="sensor-list" style="display:flex;gap:8px;flex-wrap:wrap"></div>
        </div>
        <div class="card">
          <div style="font-weight:700;margin-bottom:4px">Enter room code manually</div>
          <div style="display:flex;gap:8px">
            <input id="code-input" placeholder="ABCD12" maxlength="6"
              style="flex:1;padding:8px;border-radius:8px;border:1px solid var(--bg3);background:var(--bg2);color:var(--text);font-size:18px;letter-spacing:4px;text-transform:uppercase" />
            <button id="join-btn">Join</button>
          </div>
        </div>
        <button class="danger" id="stop-btn">Stop all sensors</button>
      </div>
    `

    this.container.querySelector('#join-btn')!.addEventListener('click', () => {
      const code = (this.container.querySelector<HTMLInputElement>('#code-input')!.value ?? '').toUpperCase()
      if (code.length === 6) void this.joinRoom(code)
    })

    this.container.querySelector('#stop-btn')!.addEventListener('click', () => {
      void this.privacy.killSwitch()
      this.updateSensorList()
    })
  }

  private async boot(): Promise<void> {
    // Check URL for auto-join params
    const params = new URLSearchParams(location.search)
    const room = params.get('room')
    const signal = params.get('signal') ?? 'ws://localhost:8787'
    if (room) {
      await this.joinRoom(room, signal)
    }
  }

  private async joinRoom(code: string, signalBase?: string): Promise<void> {
    const base = signalBase ?? (import.meta.env['VITE_SIGNAL_URL'] as string | undefined) ?? 'ws://localhost:8787'
    this.node?.close()
    this.node = new PairingNode(code, base)

    this.container.querySelector('#room-label')!.textContent = `Room: ${code}`

    this.node.on((e) => {
      const statusEl = this.container.querySelector('#conn-status')!
      if (e.type === 'connected') {
        statusEl.className = 'pill green'
        statusEl.textContent = 'Connected to host'
        void this.startSensors()
      } else if (e.type === 'disconnected') {
        statusEl.className = 'pill red'
        statusEl.textContent = 'Disconnected'
      } else if (e.type === 'reconnected') {
        statusEl.className = 'pill green'
        statusEl.textContent = `Reconnected (was down ${Math.round(e.downMs / 1000)} s)`
      }
    })
  }

  private async startSensors(): Promise<void> {
    await this.sensors.enable('battery')
    await this.sensors.enable('motion')
    await this.sensors.enable('camera')
    await this.sensors.enable('mic')
    await this.ml.enable(['pose', 'sound'])

    this.sensors.on((e: SensorEvent) => {
      this.node?.send(e)
      if (e.sensor === 'camera') {
        this.ml.processFrame(e.frame)
      } else if (e.sensor === 'mic') {
        this.ml.processAudio(e.buffer, 16000)
      }
      this.privacy.updateIndicator()
    })

    this.ml.on((r: MLResult) => {
      this.node?.send(r)
    })

    this.updateSensorList()
  }

  private updateSensorList(): void {
    const list = this.container.querySelector('#sensor-list')!
    const types = ['camera', 'mic', 'motion', 'geo', 'battery'] as const
    list.innerHTML = types
      .map((t) => {
        const on = this.sensors.isActive(t)
        return `<span class="pill ${on ? 'green' : 'gray'}">${t}</span>`
      })
      .join('')
  }
}
