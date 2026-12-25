# Changelog

## 1.1.0 - 2026-12-25

Medical content, updated to the 2025 AHA and ERC guidelines (see docs/MEDICAL.md)
- Infant compressions and chest thrusts use the heel of one hand or both thumbs. Two fingers
  are no longer taught, because they do not push deep enough.
- Call 115 as soon as the person does not respond, before checking breathing.
- AED: pads on bare skin (move or remove a bra that is in the way), front and back placement
  under 25 kg, and the left pad drawn higher, below the armpit.

CPR and AED screens
- The Start button is always fully visible above the tab bar, also in landscape.
- During a rescue the patient and method fold into one line with a Change button.
- The AED buttons appear once CPR is running, so the steps come first before that.
- While compressions are stopped, the ring counts the seconds, and a spoken reminder follows at
  10 s (20 s while an AED analyses). It also catches a forgotten "Shock given" or "No shock".
- A countdown to the next compressor swap replaces the cycle count.
- Quick check and Choking ask who the patient is before starting CPR, instead of reusing the
  last choice.
- On an iPhone, beeps play even when the silent switch is on (iOS versions with the Audio
  Session API).
- Settings and About fold away on the More tab.

Rescue log
- Starting a new rescue no longer erases the previous log. Rescues from the last 12 hours are
  kept and shared together.
- Clearing the log asks first.
- The log lists the total time compressions were interrupted.

First aid
- New topics: anaphylaxis, electric shock, low blood sugar, head injury, heat stroke, snake bite.

Sharing
- Links to the app show a title, description and icon in chat apps.

Offline
- An update is downloaded in full, past the browser's HTTP cache, and files of two versions
  are never mixed. `VERSION` in `sw.js` is now a hash of the files, checked by the tests.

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
