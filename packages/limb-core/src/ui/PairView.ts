/**
 * PairView — standalone pairing page linked from the QR code.
 * Redirects to NodeView after joining.
 */

import { injectGlobalStyles } from './styles.js'

export class PairView {
  constructor(container: HTMLElement) {
    injectGlobalStyles()
    const params = new URLSearchParams(location.search)
    const room = params.get('room')
    const signal = params.get('signal')

    if (room && signal) {
      // Auto-redirect to node page with params
      location.replace(`/node?room=${room}&signal=${encodeURIComponent(signal)}`)
      return
    }

    container.innerHTML = `
      <div style="max-width:400px;margin:40px auto;padding:24px;display:flex;flex-direction:column;gap:16px">
        <h1 style="font-size:20px;font-weight:800">👻 Add this phone as a node</h1>
        <p style="color:var(--text2);font-size:14px">Enter the 6-character code shown on the dashboard.</p>
        <div style="display:flex;gap:8px">
          <input id="code-input" placeholder="ABCD12" maxlength="6"
            style="flex:1;padding:12px;border-radius:8px;border:1px solid var(--bg3);background:var(--bg2);color:var(--text);font-size:24px;letter-spacing:6px;text-transform:uppercase;text-align:center" />
        </div>
        <button id="join-btn" style="width:100%;padding:14px;font-size:16px">Join room</button>
      </div>
    `

    container.querySelector('#join-btn')!.addEventListener('click', () => {
      const code = (container.querySelector<HTMLInputElement>('#code-input')!.value ?? '').toUpperCase()
      if (code.length === 6) {
        const base = import.meta.env['VITE_SIGNAL_URL'] as string | undefined ?? 'ws://localhost:8787'
        location.replace(`/node?room=${code}&signal=${encodeURIComponent(base)}`)
      }
    })
  }
}
