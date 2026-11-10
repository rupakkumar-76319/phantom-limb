---
inclusion: always
---
# Security and privacy rules

1. Processing on the phone by default. Raw frames and audio stay on the node device. Only `LimbEvent`s and user-approved clips cross the data channel.
2. Live view is opt-in per session and shows a visible red indicator on the node phone.
3. Clips expire. Default retention 24 h in IndexedDB on the dashboard device, configurable, with a one-tap purge.
4. Pairing codes are single-use, 6 characters, expire after 2 minutes. Rooms die when both peers leave.
5. No third-party analytics. No external calls except the signalling worker, TURN, model CDN and the alert channel the user configured.
6. Secrets only through environment variables. Run the secret scan before every commit (`npm run scan:secrets`).
7. Never recognise faces or identify individuals. Person detection yes, identity no.
8. Vulnerable users: alerts must fail loudly. If the node goes offline for 30 s the dashboard shows an offline alarm.
