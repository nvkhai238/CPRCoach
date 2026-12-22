# CPR Coach

A one-page web app that coaches a bystander through adult CPR until help arrives.

- Metronome at 110 compressions per minute (guideline range 100-120), with a visual pulse and
  a count; the first compression of every 30 is accented.
- Two modes: hands-only (continuous compressions, for anyone) and 30:2 (with a timed pause
  for two rescue breaths, under 10 s).
- Reminder to swap the person doing compressions every 2 minutes, spoken in Vietnamese when
  the device has a Vietnamese voice.
- Steps before starting (safety, check response and breathing, call 115, get an AED), how to
  compress, and how to give breaths. One-tap call to 115.
- Keeps the screen awake while running (Wake Lock API), works offline once loaded, no
  libraries, no tracking. Space starts and stops.

Run: `npm start` and open http://localhost:8000. Test: `npm test`.

The timing logic is in `cpr.js` (pure, tested); the UI is `index.html` + `app.js`.

This app follows AHA / ERC adult guidance and does not replace a first aid course. Children
and infants need different technique.
