// Patient groups and the CPR ratios offered for each (AHA 2020, unchanged in 2025).
// Adults: hands-only for anyone, 30:2 if trained.
// Children (1 year to puberty) and infants (under 1 year): breaths matter more, so 30:2 by
// default, 15:2 with two rescuers, hands-only if the rescuer cannot or will not give breaths.
export const patients = {
  adult: { ratios: [0, 30], defaultRatio: 0 },
  child: { ratios: [30, 15, 0], defaultRatio: 30 },
  infant: { ratios: [30, 15, 0], defaultRatio: 30 }
};

export function ratiosFor(patient) {
  return (patients[patient] ?? patients.adult).ratios;
}

/** Keep the chosen ratio if this patient group allows it, else its default. */
export function pickRatio(patient, ratio) {
  const p = patients[patient] ?? patients.adult;
  return p.ratios.includes(ratio) ? ratio : p.defaultRatio;
}

// First aid topics on the First aid tab; each has aid.<id>.title and aid.<id>.steps in i18n.
export const aidTopics = ['stroke', 'heart', 'bleeding', 'anaphylaxis', 'burns', 'electric', 'drowning', 'seizure', 'hypo', 'head', 'heatstroke', 'snakebite'];
