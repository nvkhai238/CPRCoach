# CPR Coach

Live: https://nvkhai238.github.io/CPRCoach/

CPR Coach is a free web app that talks a bystander through cardiac arrest, choking and the
recovery position until paramedics arrive. It works offline once opened, can be installed to
the home screen, and collects no data. The interface is in Vietnamese and English.

## What it does

| Tab | Content |
|-----|---------|
| CPR | Pick the patient (adult, child, infant) and the method (hands-only, 30:2, 15:2). A metronome at 100-120 per minute beeps, vibrates, counts and pulses. Breath pauses are timed and spoken, and every 2 minutes it reminds you to swap compressors, with a countdown. While compressions are stopped it counts the seconds and reminds you to resume. It also has steps for before you start, technique and compression depth for each patient group, and how to give rescue breaths. During a rescue the patient and method fold into one line that can be reopened to change them. |
| AED | Step-by-step AED use with a pad placement drawing. Once CPR is running, four buttons drive the flow: AED arrived, Analysing, Shock given, No shock. Analysing pauses the compression clock and shows "do not touch". After a shock (or no shock) compressions restart at once. |
| Choking | Adults and children: 5 back blows, then 5 abdominal thrusts (chest thrusts in pregnancy or obesity). Infants: 5 back blows, then 5 chest thrusts, never abdominal thrusts. When the person becomes unresponsive, a button for each patient group starts CPR. |
| First aid | The recovery position (for someone unresponsive who is breathing normally), plus stroke (FAST signs), heart attack (including when aspirin is appropriate), severe bleeding (pressure, tourniquet), burns (20 minutes of cool running water, no folk remedies), seizures, drowning, anaphylaxis, electric shock, low blood sugar, head injury, heat stroke and snake bite. |
| Quick check | Reached from the CPR tab. It asks in order whether the scene is safe, whether the person responds and whether they breathe normally, then sends you to CPR (you pick adult, child or infant and it starts), the recovery position or the choking steps. |
| Practice | Reached from More. A tap pad shows your rate and whether it is too slow, on rhythm or too fast, with an optional beep at 110. |
| More | Emergency numbers (115 ambulance, 114 fire, 113 police) and a GPS button that shows your coordinates and a map link to read out or send to the dispatcher. Also the rescue log, settings and sources. The log is a handover summary for paramedics (start time, patient, method, compression time, interruptions, AED arrival, shocks and their times, swaps), and you can share or copy it. Earlier rescues from the last 12 hours are kept and shared with it. Settings: rate, beep, voice, vibration. A link opens `poster.html`, a printable A4 wall poster with the four CPR steps, the drawings and a QR code to the app. |

The red "Call 115" button is always at the top. While CPR runs, a status bar on every other
tab shows the count and the elapsed time, and the screen stays awake (Wake Lock API).
Pressing Space starts, pauses and resumes CPR. The colours follow the phone's light or dark mode, since a light screen is easier
to read in sunlight.

Beeps are scheduled up to 1.5 s ahead on the Web Audio clock instead of being fired per frame.
That keeps the spacing exact, and in Chrome the rhythm and the 2-minute swap reminder keep
going while the page is hidden, for example during the 115 call. If the page is reloaded or the
browser is killed during a rescue, reopening it within an hour offers to continue, with the
compression time and the log kept.

## How it is built

The app uses plain HTML, CSS and ES modules. It has no framework, no build step and no runtime
dependencies.

```mermaid
flowchart LR
  classDef box fill:#f1f5f9,stroke:#475569,color:#0f172a
  html[index.html<br/>views and text slots]:::box --> app[src/app.js<br/>UI, audio, voice, AED, log]:::box
  app --> cpr[src/cpr.js<br/>rhythm, phases, timer]:::box
  app --> proto[src/protocols.js<br/>patient groups and ratios]:::box
  app --> log[src/log.js<br/>events and handover summary]:::box
  app --> i18n[src/i18n.js<br/>vi and en text]:::box
  app --> art[src/art.js<br/>inline SVG drawings]:::box
  app --> tri[src/triage.js<br/>quick check questions]:::box
  app --> pr[src/practice.js<br/>tap rate and score]:::box
  app --> loc[src/location.js<br/>GPS fix for the dispatcher]:::box
  sw[sw.js<br/>offline cache]:::box -.-> html
```

- `src/cpr.js` is pure timing logic. `phaseAt(ms, {ratio, rate})` returns whether to compress
  or breathe, the count, the cycle and the 2-minute swaps. `createTimer` only counts while
  compressions run, so AED analysis does not advance the rhythm.
- `src/i18n.js` holds every visible string. Elements carry `data-i18n` (text),
  `data-i18n-list` (an `<ol>` filled from an array) or `data-i18n-aria`. To add a language,
  add a table with the same keys. The tests fail if a key, list length or placeholder differs.
- The settings and the last rescue log are kept in `localStorage`.

AED flow:

```mermaid
stateDiagram-v2
  classDef s fill:#f1f5f9,stroke:#475569,color:#0f172a
  [*] --> Compressing: Start CPR
  Compressing --> Paused: Stop
  Paused --> Compressing: Resume
  Compressing --> Analysing: AED is analysing
  Analysing --> Compressing: Shock given / No shock
  Compressing --> Ended: End rescue
  Paused --> Ended: End rescue
  Ended --> [*]
  class Compressing,Paused,Analysing,Ended s
```

## Run and test

```sh
npm start          # http://localhost:8000
npm test           # unit tests, content checks, offline cache check, e2e in headless Chrome
npm run shots      # screenshots into shots/ (needs npm start running)
```

The end-to-end tests (`test/e2e*.test.js`: the rescue flow, screen states and log, and layout) start their
own server and drive real headless Chrome over the DevTools protocol. They skip themselves if
Chrome is not installed. CI runs every test on
each push (`.github/workflows/test.yml`).

`VERSION` in `sw.js` is a hash of the cached files, so installed copies update whenever a file
changes. After an edit, `npm test` fails with the new value to set.

## Medical content and limits

The content follows lay-rescuer guidance from the American Heart Association and the European
Resuscitation Council, updated to their 2025 guidelines. Burns and seizures still follow the
2020-2021 editions:

- Rate 100-120 per minute. Depth 5-6 cm in adults, about 5 cm in children (one third of the
  chest) and about 4 cm in infants. Let the chest recoil fully.
- Adults: hands-only CPR for anyone, 30:2 if trained. Children and infants: 30:2 by default,
  15:2 with two rescuers, hands-only if breaths are not possible.
- Infants: push with the heel of one hand or both thumbs, not two fingers.
- Call 115 as soon as the person does not respond, then check breathing.
- Swap compressors every 2 minutes. Keep pauses for breaths under 10 seconds.
- Choking: back blows and abdominal thrusts in adults and children over 1 year, back blows and
  chest thrusts in infants.

[docs/MEDICAL.md](docs/MEDICAL.md) is a sheet for clinical review. It lists every clinical
value, where it is in the code and its source.

This app is an aid. It does not replace a hands-on first aid course or emergency services.
The emergency number is 115 (Vietnam). The handover log uses the phone clock and is not a
medical record.

## License

MIT
