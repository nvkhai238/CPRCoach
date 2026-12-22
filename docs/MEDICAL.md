# Medical content review sheet

This sheet is for a clinician or first aid instructor who wants to check the app. It lists
every clinical number or instruction in CPR Coach, where it lives in the code, and the guidance
it follows. All visible text is in `src/i18n.js`, in two parallel tables (`vi` and `en`) with
the same keys. Timing values are in `src/cpr.js` and `src/protocols.js`.

Sources:

- AHA 2020: American Heart Association Guidelines for CPR and Emergency Cardiovascular Care
  (2020). Part 3 covers adult basic life support, Part 4 paediatric basic life support.
- ERC 2021: European Resuscitation Council Guidelines 2021. The relevant sections are Basic
  Life Support, Paediatric Life Support and First Aid.
- AHA/ARC 2020: AHA and American Red Cross Focused Update on First Aid (2020).

## CPR

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Compression rate | 100-120/min, default 110 | `src/cpr.js` `MIN_RATE`, `MAX_RATE`, `DEFAULT_RATE` | AHA 2020, ERC 2021 |
| Depth, adult | 5-6 cm | `depth.adult`, `how.adult` | AHA 2020, ERC 2021 |
| Depth, child | about 5 cm, one third of the chest | `depth.child`, `how.child` | AHA 2020, ERC 2021 |
| Depth, infant | about 4 cm, one third of the chest | `depth.infant`, `how.infant` | AHA 2020, ERC 2021 |
| Hand position, infant | 2 fingers (1 rescuer), 2-thumb encircling (2 rescuers), just below the nipple line | `how.infant` | AHA 2020 |
| Methods offered, adult | hands-only (default) or 30:2 | `src/protocols.js` | AHA 2020: hands-only for untrained lay rescuers |
| Methods offered, child and infant | 30:2 (default), 15:2 (2 rescuers), hands-only | `src/protocols.js` | AHA 2020; ERC 2021 |
| Breath pause | 5 s for 2 breaths (under 10 s) | `src/cpr.js` `BREATH_MS` | AHA 2020 |
| Compressor swap | every 2 minutes | `src/cpr.js` `SWAP_MS` | AHA 2020, ERC 2021 |
| Alone without a phone | adult: call first; child or infant: 2 minutes of CPR first | `before.alone` | AHA 2020 |
| Agonal gasping | counted as not breathing | `before.steps`, `triage.q.breathing` | AHA 2020, ERC 2021 |

## AED

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Pad placement | right below the collarbone, left side below the armpit | `aed.steps` | AHA 2020, ERC 2021 |
| Small child | child pads if available; front and back if the pads would touch | `aed.steps` | AHA 2020 |
| During analysis | no one touches; compressions pause (the app's timer pauses) | `aed.steps`, `src/app.js` | AHA 2020 |
| After shock or no shock | restart compressions at once for 2 minutes | `aed.steps`, `src/app.js` `afterAnalysis` | AHA 2020 |

## Choking and recovery position

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Effective cough | encourage coughing, no back blows | `choke.cough` | ERC 2021 |
| Adult or child over 1 | 5 back blows, then 5 abdominal thrusts, repeat | `choke.adult` | ERC 2021 (AHA 2020 allows abdominal thrusts alone) |
| Pregnant or obese | chest thrusts | `choke.adult` | AHA 2020 |
| Infant | 5 back blows, then 5 chest thrusts; no abdominal thrusts; no blind finger sweep | `choke.infant` | AHA 2020, ERC 2021 |
| Becomes unresponsive | call 115, start CPR, look in the mouth before breaths | `choke.unconscious` | AHA 2020, ERC 2021 |
| Recovery position | for unresponsive, breathing normally; keep checking breathing | `recovery.*` | ERC 2021 |

## First aid

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Stroke | FAST signs, call at once, note the time, nothing by mouth | `aid.stroke.steps` | AHA/ARC 2020, ERC 2021 |
| Chest pain | call, rest; chew aspirin 150-300 mg if adult, not allergic, no bleeding disorder | `aid.heart.steps` | ERC 2021 (AHA/ARC 2020 gives 162-325 mg) |
| Severe bleeding | direct pressure; tourniquet 5-7 cm above the wound for life-threatening limb bleeding, note the time | `aid.bleeding.steps` | AHA/ARC 2020, ERC 2021 |
| Burns | cool running water for at least 20 minutes, no ice, no home remedies, cling film | `aid.burns.steps` | ERC 2021 |
| Seizure | protect the head, do not restrain, nothing in the mouth, time it; call if over 5 minutes | `aid.seizure.steps` | AHA/ARC 2020 |
| Drowning | reach or throw, do not drain water; 5 initial breaths, then 30:2 | `aid.drowning.steps` | ERC 2021 |

## Local details

- Emergency numbers are for Vietnam: 115 ambulance, 114 fire, 113 police (`index.html`,
  `sos.*`).
- The Vietnamese text names common folk remedies to avoid: toothpaste or fish sauce on burns,
  and coining or pricking fingertips in a stroke.

## Review record

| Date | Reviewer | Scope | Result |
|------|----------|-------|--------|
| | | | |
