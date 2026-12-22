// Simple inline illustrations (no image files, so they work offline and scale crisply).
// Colors come from CSS variables so they follow the theme.

const torso = `
  <path d="M60 18 Q100 4 140 18 L152 60 Q156 120 146 176 L54 176 Q44 120 48 60 Z"
        fill="var(--skin)" stroke="var(--line)" stroke-width="2"/>
  <path d="M100 30 L100 120" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4" opacity=".55"/>
  <path d="M66 30 Q84 38 98 32 M134 30 Q116 38 102 32" stroke="var(--line)" stroke-width="2" fill="none" opacity=".6"/>`;

/** Where to push, per patient group. */
export function handArt(patient, label) {
  const target = patient === 'infant'
    ? `<circle cx="100" cy="88" r="7" fill="var(--accent)"/>
       <rect x="92" y="84" width="7" height="30" rx="3.5" fill="var(--ink)" opacity=".85"/>
       <rect x="101" y="84" width="7" height="30" rx="3.5" fill="var(--ink)" opacity=".85"/>
       <circle cx="78" cy="74" r="3" fill="var(--line)"/><circle cx="122" cy="74" r="3" fill="var(--line)"/>
       <path d="M78 74 L122 74" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 3"/>`
    : `<ellipse cx="100" cy="96" rx="${patient === 'child' ? 16 : 20}" ry="${patient === 'child' ? 12 : 15}" fill="var(--accent)" opacity=".9"/>
       <ellipse cx="100" cy="96" rx="${patient === 'child' ? 22 : 28}" ry="${patient === 'child' ? 17 : 21}" fill="none" stroke="var(--accent)" stroke-width="2" opacity=".5"/>`;
  return `<svg viewBox="0 0 200 180" role="img" aria-label="${label}" class="art">${torso}${target}</svg>`;
}

/** AED pad placement: right below the collarbone, left side below the armpit. */
export function padsArt(label) {
  const pad = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">
      <rect x="-17" y="-24" width="34" height="48" rx="6" fill="var(--pad)" stroke="var(--line)" stroke-width="2"/>
      <path d="M-5 -6 L3 -6 L-3 4 L5 4 L-4 16" stroke="var(--accent)" stroke-width="3" fill="none"/>
    </g>`;
  // The person faces us, so their right side is on our left.
  return `<svg viewBox="0 0 200 180" role="img" aria-label="${label}" class="art">${torso}
    ${pad(74, 56, -8)}${pad(138, 122, 24)}
    <path d="M74 80 Q60 140 90 176 M138 146 Q130 168 110 176" stroke="var(--pad)" stroke-width="3" fill="none"/>
  </svg>`;
}

/** Recovery position: on the side, top knee bent forward, hand under the cheek, head tilted back. */
export function recoveryArt(label) {
  const limb = 'stroke="var(--line)" stroke-width="2" fill="var(--skin)"';
  return `<svg viewBox="0 0 260 130" role="img" aria-label="${label}" class="art wide">
    <path d="M10 112 H250" stroke="var(--line)" stroke-width="2"/>
    <path d="M58 92 L40 110 L72 110 Z" ${limb}/>
    <rect x="62" y="70" width="96" height="34" rx="16" ${limb}/>
    <path d="M154 86 L206 92 L208 108 L150 104 Z" ${limb}/>
    <path d="M150 78 L188 60 L212 104 L196 108 L180 76 L158 92 Z" ${limb}/>
    <circle cx="42" cy="80" r="17" ${limb}/>
    <path d="M70 78 L48 96 L30 98" stroke="var(--line)" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M70 78 L48 96 L30 98" stroke="var(--skin)" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M30 70 Q22 78 26 90" stroke="var(--accent)" stroke-width="3" fill="none" stroke-dasharray="4 4"/>
  </svg>`;
}
