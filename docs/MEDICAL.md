# Medical content review sheet

This sheet is for a clinician or first aid instructor who wants to check the app. It lists
every clinical number or instruction in CPR Coach, where it lives in the code, and the guidance
it follows. All visible text is in `src/i18n.js`, in two parallel tables (`vi` and `en`) with
the same keys. Timing values are in `src/cpr.js` and `src/protocols.js`.

Sources:

- AHA 2025: American Heart Association Guidelines for CPR and Emergency Cardiovascular Care,
  Part 6 (paediatric basic life support, https://doi.org/10.1161/CIR.0000000000001370) and
  Part 7 (adult basic life support, https://doi.org/10.1161/CIR.0000000000001369). Part 6 states
  that existing guidelines remain relevant unless it updates them.
- ERC 2025: European Resuscitation Council Guidelines 2025, checked through the Resuscitation
  Council UK 2025 adult, paediatric and first aid pages, which are based on them
  (https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines).
- AHA 2020, ERC 2021 and AHA/ARC 2020 (first aid focused update): the earlier editions.
- WHO SEARO 2016: Guidelines for the management of snakebites, second edition, WHO Regional Office
  for South-East Asia. Read through search excerpts only.
- NHS: head injury and concussion, https://www.nhs.uk/conditions/head-injury-and-concussion/.
- Better Health Victoria, https://www.betterhealth.vic.gov.au/health/healthyliving/electric-shock,
  and St John Ambulance Australia fact sheet, for electric shock. Read through search excerpts only.

What was checked for the 2025 update (December 2026): the Resuscitation Council UK pages, and the
abstracts and press releases of the AHA guidelines. The full AHA and ERC texts were not read.
Rows whose basis names only a 2020 or 2021 edition were not confirmed in a 2025 text, so please
check those first.

## CPR

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Compression rate | 100-120/min, default 110 | `src/cpr.js` `MIN_RATE`, `MAX_RATE`, `DEFAULT_RATE` | AHA 2020, ERC 2025 |
| Depth, adult | 5-6 cm | `depth.adult`, `how.adult` | AHA 2020, ERC 2025 |
| Depth, child | about 5 cm, one third of the chest | `depth.child`, `how.child` | AHA 2020, ERC 2021 |
| Depth, infant | about 4 cm, one third of the chest | `depth.infant`, `how.infant` | AHA 2020, ERC 2021 |
| Hand position, infant | heel of one hand, or 2-thumb encircling if the hands reach around the chest; just below the nipple line; not 2 fingers | `how.infant` | AHA 2025 (ERC 2025: 2-thumb encircling) |
| Methods offered, adult | hands-only (default) or 30:2 | `src/protocols.js` | AHA 2020, ERC 2025: hands-only if untrained |
| Methods offered, child and infant | 30:2 (default), 15:2 (2 rescuers), hands-only | `src/protocols.js` | AHA 2020. ERC 2025 differs: 5 initial breaths, and 15:2 for anyone trained in paediatric life support |
| Breath pause | 5 s for 2 breaths (under 10 s) | `src/cpr.js` `BREATH_MS` | AHA 2020 |
| Compressor swap | every 2 minutes | `src/cpr.js` `SWAP_MS` | AHA 2020, ERC 2025 (paediatric) |
| Pause reminder | spoken at 10, 20 and 30 s without compressions; at 20, 40 and 60 s while an AED analyses | `src/cpr.js` `pauseReminders` | AHA 2020 (pauses under 10 s). The 20 s for analysis is our own choice |
| When to call | as soon as the person does not respond, before checking breathing | `before.steps`, `triage.q.breathing` | ERC 2025 |
| Alone without a phone | adult: call first; child or infant: 2 minutes of CPR first | `before.alone` | AHA 2020 |
| Agonal gasping | counted as not breathing | `before.steps`, `triage.q.breathing` | AHA 2020, ERC 2021 |

## AED

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Pad placement | right below the collarbone, left side below the armpit | `aed.steps`, `padsArt` in `src/art.js` | AHA 2020, ERC 2025 |
| Bare skin | pads on bare skin; move or remove a bra that is in the way | `aed.steps` | ERC 2025 |
| Small child | under 25 kg: child pads or child mode if available, front and back | `aed.steps` | ERC 2025; AHA 2025 (child attenuator if available) |
| During analysis | no one touches; compressions pause (the app's timer pauses) | `aed.steps`, `src/app.js` | AHA 2020 |
| After shock or no shock | restart compressions at once for 2 minutes | `aed.steps`, `src/app.js` `afterAnalysis` | AHA 2020, ERC 2025 |

## Choking and recovery position

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Effective cough | encourage coughing, no back blows | `choke.cough` | ERC 2021 |
| Adult or child over 1 | 5 back blows, then 5 abdominal thrusts, repeat | `choke.adult` | AHA 2025, ERC 2025 |
| Pregnant or obese | chest thrusts | `choke.adult` | AHA 2020 |
| Infant | 5 back blows, then 5 chest thrusts with the heel of one hand or both thumbs; no abdominal thrusts; no blind finger sweep | `choke.infant` | AHA 2025 (heel of one hand), ERC 2025 (2 thumbs) |
| Becomes unresponsive | call 115, start CPR, look in the mouth before breaths | `choke.unconscious` | AHA 2020, ERC 2021 |
| Recovery position | for unresponsive, breathing normally; after trauma only if the airway needs it | `recovery.*` | ERC 2021. ERC 2025 (UK text): do not use it in trauma or agonal breathing |

## First aid

| Item | Value in the app | Where | Basis |
|------|------------------|-------|-------|
| Stroke | FAST signs, call at once, note the time, nothing by mouth | `aid.stroke.steps` | AHA/ARC 2020, ERC 2025 (FAST) |
| Chest pain | call, rest; chew aspirin 150-300 mg if adult, not allergic, no bleeding disorder | `aid.heart.steps` | ERC 2021 (AHA/ARC 2020: 162-325 mg; UK 2025: 300 mg) |
| Severe bleeding | direct pressure; tourniquet 5-7 cm above the wound for life-threatening limb bleeding, note the time | `aid.bleeding.steps` | AHA/ARC 2020, ERC 2025 |
| Burns | cool running water for at least 20 minutes, no ice, no home remedies, cling film | `aid.burns.steps` | ERC 2021 |
| Seizure | protect the head, do not restrain, nothing in the mouth, time it; call if over 5 minutes | `aid.seizure.steps` | AHA/ARC 2020 |
| Drowning | reach or throw, do not drain water; 5 initial breaths, then 30:2 | `aid.drowning.steps` | ERC 2025 |
| Anaphylaxis | call; adrenaline auto-injector in the outer thigh, second dose after 5 minutes; lie down, or sit if breathing is hard | `aid.anaphylaxis.steps` | ERC 2025 |
| Low blood sugar | 15-20 g of sugar if able to swallow, repeat after 15 minutes; nothing by mouth if unresponsive | `aid.hypo.steps` | ERC 2025 |
| Heat stroke | cold water up to the neck, or other cooling, for 15 minutes or until alert; cool first, transport second | `aid.heatstroke.steps` | ERC 2025. Holding the head above water is our addition |
| Snake bite | keep still, splint the limb, remove tight items, fast transport; no tourniquet, cutting, sucking, ice or herbs | `aid.snakebite.steps` | ERC 2025 (UK text, written for adders), WHO SEARO 2016. Pressure bandaging is left out: WHO limits it to some species |
| Electric shock | power off first, dry non-conducting object, stay away from power lines, see a doctor even if well | `aid.electric.steps` | Better Health Victoria, St John Ambulance Australia |
| Head injury | when to call, when to go to hospital, 24 hours with someone, keep the neck still | `aid.head.steps` | NHS, ERC 2025 (neck). NHS lists seizures only for children; the app applies them to everyone |

## Local details

- Emergency numbers are for Vietnam: 115 ambulance, 114 fire, 113 police (`index.html`,
  `sos.*`). Vietnam plans to merge them into a single number, so check this again before each
  release.
- The Vietnamese text names common folk remedies to avoid: toothpaste or fish sauce on burns,
  and coining or pricking fingertips in a stroke.

## Review record

| Date | Reviewer | Scope | Result |
|------|----------|-------|--------|
| | | | |
