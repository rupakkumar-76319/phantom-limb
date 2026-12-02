# Blog draft — Phantom Limb

*For dev.to, tagged #KiroweenHackathon26*

---

## That old phone in your drawer is worth more than you think

Every home has one. A phone from two generations ago, screen cracked, sitting in a drawer because it still works but you bought something better.

Phantom Limb gives it a job.

One QR scan and it becomes a node: streaming camera frames, motion data, microphone audio, battery level, and location to a dashboard on your laptop. No app to install. No account to create. The browser is the app.

### How it works

The phone opens a URL. The dashboard generates a room code and a QR. The phone scans the QR, joins the WebRTC room, and starts streaming over an encrypted data channel. The signalling server (a 100-line Cloudflare Worker) forgets the room the moment both peers disconnect. Nothing is stored. Nothing is logged.

On the phone, three MediaPipe models run entirely on-device:
- **Pose Landmarker** detects falls by comparing the vertical and horizontal spread of body landmarks.
- **EfficientDet** detects person presence for zone-based monitoring.
- **YAMNet** classifies sounds: baby cry, glass breaking, smoke alarm, speech.

When a rule fires, the last 10 seconds of camera frames are rendered into a WebM clip and shown on the dashboard. One click downloads it.

### Two apps, one library

**Night Nurse** watches a baby or patient room. It has a fall rule, a cry rule, a night mode that dims the UI, and an "I am on it" button that acknowledges the alert and clears the screen.

**Watchtower** lets you draw zones (by time of day) and get an alert when a person enters one. At the end of the day, download a JSON digest of every event.

Both apps import from a single public API in `@phantom-limb/limb-core`. The boundary MCP server enforces this: `check_imports` will flag any file that reaches into the library's internals.

### What Kiro did

The entire codebase — 35+ TypeScript files across 7 packages, 3 CI workflows, 4 deploy configs, 3 MCP tools, and all the docs — was written by Kiro in one session. I reviewed and approved. The boundary MCP `scaffold_app` tool creates a new app in under 60 seconds.

### Try it

- Dashboard: https://phantom-limb.pages.dev
- Night Nurse: https://night-nurse.pages.dev
- Watchtower: https://watchtower.pages.dev
- Code: https://github.com/rupakkumar-76319/phantom-limb

---

*Phantom Limb. Your old phone, back on duty.*
