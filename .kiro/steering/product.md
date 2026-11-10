---
inclusion: always
---
# Product: Phantom Limb

Phantom Limb turns any retired phone into a smart sensor node through a web page. No app store, no account, no cloud video.
A phone opens the node URL, scans a QR code from the dashboard, and starts streaming camera, microphone, motion and location
over WebRTC to the dashboard. Detection (pose, person, sound) runs on the phone itself. Only events and short clips leave the device.

## Why
Hundreds of millions of working phones sit in drawers. Families and small shops in India pay for CCTV or baby monitors they
cannot afford, or go without. A phone they already own can do the job.

## Who
- Caregivers watching an elder or baby in another room (app: Night Nurse).
- Shop owners and households wanting a doorstep or counter camera (app: Watchtower).
- Developers who want a tested skeleton for any phone-as-sensor product (the template itself).

## What ships (Skeleton Crew category)
1. `packages/limb-core` - the skeleton: pairing, sensors, on-device ML, alerts, dashboard shell, privacy controls.
2. `apps/night-nurse` - fall and cry monitor built on the skeleton.
3. `apps/watchtower` - motion-zone camera with a daily digest built on the skeleton.

## Non-goals
No cloud recording, no face recognition, no accounts in v1, no native apps.

## Tone
Halloween flavour in names and visuals (phantom, seance, haunt), but the UI copy stays plain and calm because the users are worried caregivers.
