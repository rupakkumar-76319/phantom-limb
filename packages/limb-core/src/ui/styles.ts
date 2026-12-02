/** Shared dark-theme CSS injected once into document.head */
export const GLOBAL_CSS = `
  :root {
    --bg: #0f172a;
    --bg2: #1e293b;
    --bg3: #334155;
    --text: #f1f5f9;
    --text2: #94a3b8;
    --accent: #818cf8;
    --green: #22c55e;
    --red: #ef4444;
    --yellow: #eab308;
    --radius: 12px;
    --gap: 16px;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; }
  button {
    cursor: pointer; border: none; border-radius: 8px;
    padding: 8px 16px; font-size: 14px; font-weight: 600;
    background: var(--accent); color: #fff;
    transition: opacity .15s;
  }
  button:hover { opacity: .85; }
  button.danger { background: var(--red); }
  button.ghost { background: var(--bg3); color: var(--text); }
  .card {
    background: var(--bg2); border-radius: var(--radius);
    padding: var(--gap); display: flex; flex-direction: column; gap: 8px;
  }
  .pill {
    display: inline-block; border-radius: 999px;
    padding: 2px 10px; font-size: 12px; font-weight: 600;
  }
  .pill.green { background: #14532d; color: var(--green); }
  .pill.red { background: #450a0a; color: var(--red); }
  .pill.yellow { background: #422006; color: var(--yellow); }
  .pill.gray { background: var(--bg3); color: var(--text2); }
`

let injected = false
export function injectGlobalStyles(): void {
  if (injected) return
  injected = true
  const style = document.createElement('style')
  style.textContent = GLOBAL_CSS
  document.head.appendChild(style)
}
