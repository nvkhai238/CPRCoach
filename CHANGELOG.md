# Changelog

## 1.0.0 - 2026-12-22

First complete release.

CPR
- Patient groups: adult, child and infant, each with its own technique, compression depth and
  default method.
- Methods: hands-only, 30:2 and 15:2. Breath pauses are timed and spoken.
- Rate from 100 to 120 per minute. Beeps are scheduled ahead on the audio clock, so they keep
  going while the page is hidden.
- Swap reminder every 2 minutes, vibration on each beat, wake lock.
- Pause and resume. When the patient or method changes mid-rescue, the count restarts and the
  change is logged.
- An interrupted rescue (reload or browser killed) can be continued within an hour.

AED
- Step-by-step guide with a pad placement drawing.
- Buttons for analysing, shock and no shock. Analysing pauses compressions; after a shock,
  compressions restart at once.

Other guides
- Quick check questions (safety, response, breathing) that lead to CPR, the recovery
  position, choking or "watch and call".
- Choking guide for adults and children, and for infants.
- First aid: recovery position, stroke, heart attack, severe bleeding, burns, seizures,
  drowning.

Handover and help
- Rescue log with start time, patient, method, compression time, AED arrival, shocks, swaps and
  changes. You can share or copy it, and it is kept across reloads.
- Emergency numbers (115, 114, 113) and a GPS location with a map link for the dispatcher.
- Rhythm practice pad with rate feedback.
- Printable A4 poster with a QR code.

Platform
- Vietnamese and English.
- Installable PWA that works offline.
- Content-Security-Policy.
- Lighthouse scores: Performance 99, Accessibility 100, Best Practices 100, SEO 100.
- Tests: unit tests, content checks, an offline cache check, and an end-to-end run in headless
  Chrome. CI runs them on every push.
