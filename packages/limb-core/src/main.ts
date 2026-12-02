/**
 * main.ts — Phantom Limb PWA entry point.
 *
 * Mode is determined by URL:
 *  /            → Dashboard (host view, manages nodes)
 *  /node        → Node view (runs on the phone)
 *  /playground  → Raw event viewer for dev/testing
 *  /pair        → Pairing flow (QR scan or code entry)
 */

import { Dashboard } from './ui/Dashboard.js'
import { NodeView } from './ui/NodeView.js'
import { Playground } from './ui/Playground.js'
import { PairView } from './ui/PairView.js'

const app = document.getElementById('app')!
const path = location.pathname.replace(/\/$/, '') || '/'

if (path === '/node') {
  new NodeView(app)
} else if (path === '/playground') {
  new Playground(app)
} else if (path === '/pair') {
  new PairView(app)
} else {
  new Dashboard(app)
}
