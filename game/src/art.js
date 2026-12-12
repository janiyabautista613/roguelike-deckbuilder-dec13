// art.js — hand-drawn inline SVG creatures and card icons. No image files, ever.
const eyes = (x, y, gap, r = 5) =>
  `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="#fff"/>` +
  `<circle cx="${x - gap}" cy="${y + 1}" r="${r * 0.55}" fill="#0b1c26"/><circle cx="${x + gap}" cy="${y + 1}" r="${r * 0.55}" fill="#0b1c26"/>`;
const teeth = (x, y, n, w, h, flip = 1) =>
  Array.from({ length: n }, (_, i) => `<path d="M${x + i * w},${y} l${w / 2},${h * flip} l${w / 2},${-h * flip} Z" fill="#f4ecd8"/>`).join('');

// One silhouette per creature kind, tinted by its hue.
export function enemyArt(kind, hue) {
  const c = `hsl(${hue} 62% 46%)`, d = `hsl(${hue} 66% 30%)`, l = `hsl(${hue} 78% 66%)`;
  const bodies = {
    crab: `<path d="M28,118 l-18,26 M44,128 l-12,28 M156,118 l18,26 M140,128 l12,28" stroke="${d}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="26" cy="72" r="24" fill="${c}"/><circle cx="158" cy="72" r="24" fill="${c}"/>
      <path d="M26,50 l14,18 l-22,4 Z M158,50 l-14,18 l22,4 Z" fill="${l}"/>
      <ellipse cx="92" cy="104" rx="58" ry="40" fill="${c}"/><ellipse cx="92" cy="92" rx="44" ry="27" fill="${l}"/>
      <path d="M76,66 v-20 M108,66 v-20" stroke="${d}" stroke-width="7" stroke-linecap="round"/>${eyes(92, 42, 16, 7)}
      <path d="M70,116 q22,12 44,0" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    angler: `<path d="M92,20 q4,26 -18,36" stroke="${d}" stroke-width="6" fill="none"/><circle cx="70" cy="60" r="13" fill="#ffe45e"/><circle cx="70" cy="60" r="24" fill="#ffe45e" opacity=".25"/>
      <ellipse cx="96" cy="112" rx="62" ry="48" fill="${c}"/><path d="M40,132 q56,34 112,0 q-10,26 -56,26 q-46,0 -56,-26" fill="${d}"/>
      ${teeth(52, 130, 6, 15, 20)}${teeth(60, 158, 5, 15, -16)}${eyes(96, 96, 24, 8)}
      <path d="M150,96 q30,-16 26,22 q-18,10 -30,-2" fill="${l}"/>`,
    eel: `<path d="M18,142 C60,70 84,168 118,96 C136,58 152,66 166,44" stroke="${c}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M18,142 C60,70 84,168 118,96" stroke="${l}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>
      <circle cx="168" cy="42" r="21" fill="${c}"/>${teeth(156, 56, 3, 9, 12)}${eyes(168, 36, 9, 5)}
      <path d="M58,104 l-14,-20 M96,128 l-6,-24 M132,84 l4,-24" stroke="#ffe45e" stroke-width="5" stroke-linecap="round"/>`,
    jelly: `<path d="M34,96 a58,52 0 0 1 116,0 q-14,12 -29,0 q-14,12 -29,0 q-14,12 -29,0 q-15,12 -29,0" fill="${c}" opacity=".92"/>
      <ellipse cx="92" cy="66" rx="34" ry="24" fill="${l}" opacity=".8"/>
      <path d="M48,104 q-10,34 4,58 M76,108 q-6,36 6,56 M108,108 q6,36 -6,56 M136,104 q10,34 -4,58" stroke="${l}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${eyes(92, 78, 18, 6)}<circle cx="92" cy="98" r="6" fill="${d}"/>`,
    brute: `<rect x="42" y="52" width="100" height="104" rx="34" fill="${c}"/><rect x="42" y="52" width="100" height="44" rx="22" fill="${l}"/>
      <circle cx="24" cy="118" r="22" fill="${d}"/><circle cx="160" cy="118" r="22" fill="${d}"/>
      <circle cx="60" cy="130" r="10" fill="#e8e3d0"/><circle cx="124" cy="140" r="13" fill="#e8e3d0"/><circle cx="96" cy="122" r="8" fill="#e8e3d0"/>
      ${eyes(92, 82, 20, 7)}<path d="M66,112 h52" stroke="${d}" stroke-width="8" stroke-linecap="round"/>${teeth(70, 114, 4, 12, 12)}`,
    squid: `<path d="M92,14 C128,52 134,96 122,122 L62,122 C50,96 56,52 92,14Z" fill="${c}"/>
      <path d="M92,14 C108,48 110,88 104,120 L80,120 C74,88 76,48 92,14Z" fill="${l}" opacity=".75"/>
      <path d="M58,122 q-14,34 2,52 M80,126 q-6,32 6,50 M104,126 q6,32 -6,50 M126,122 q14,34 -2,52" stroke="${c}" stroke-width="11" fill="none" stroke-linecap="round"/>
      ${eyes(92, 104, 20, 8)}<path d="M40,60 q-24,4 -28,28 q20,6 34,-8 M144,60 q24,4 28,28 q-20,6 -34,-8" fill="${l}"/>`,
    golem: `<rect x="46" y="30" width="92" height="62" rx="12" fill="${d}"/><rect x="34" y="92" width="116" height="70" rx="14" fill="${c}"/>
      <rect x="8" y="96" width="30" height="62" rx="12" fill="${d}"/><rect x="146" y="96" width="30" height="62" rx="12" fill="${d}"/>
      <circle cx="92" cy="126" r="19" fill="#ffd166"/><circle cx="92" cy="126" r="30" fill="#ffd166" opacity=".25"/>
      <rect x="62" y="56" width="60" height="10" rx="5" fill="#ffe45e"/>
      <circle cx="52" cy="104" r="5" fill="#e8e3d0"/><circle cx="132" cy="104" r="5" fill="#e8e3d0"/><circle cx="52" cy="150" r="5" fill="#e8e3d0"/><circle cx="132" cy="150" r="5" fill="#e8e3d0"/>`,
    siren: `<path d="M92,86 C70,120 118,140 96,176 q26,-4 34,-26 q-30,2 -36,-22 q-6,-24 -2,-42" fill="${c}"/>
      <path d="M58,44 q-16,52 8,84 M126,44 q16,52 -8,84" stroke="${d}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <circle cx="92" cy="52" r="30" fill="${l}"/><path d="M62,48 a30,30 0 0 1 60,0 l0,-14 a30,22 0 0 0 -60,0Z" fill="${d}"/>
      ${eyes(92, 52, 11, 5)}<ellipse cx="92" cy="68" rx="7" ry="9" fill="${d}"/>
      <path d="M66,96 q-30,10 -38,34 M118,96 q30,10 38,34" stroke="${l}" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    urchin: `${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<path d="M92,96 L${92 + Math.cos(a) * 80},${96 + Math.sin(a) * 80}" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`; }).join('')}
      <circle cx="92" cy="96" r="46" fill="${c}"/><circle cx="76" cy="80" r="9" fill="${l}"/><circle cx="110" cy="106" r="7" fill="${l}"/>
      ${eyes(92, 92, 16, 7)}<path d="M74,116 q18,-10 36,0" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    captain: `<path d="M52,176 L64,92 h56 l12,84Z" fill="${d}"/><path d="M64,92 l28,34 l28,-34 l-8,84 h-40Z" fill="${c}"/>
      <circle cx="92" cy="62" r="27" fill="#d8e6dd"/><path d="M52,48 q40,-30 80,0 l-8,12 q-32,-16 -64,0Z" fill="#14232e"/>
      <circle cx="92" cy="34" r="9" fill="#ffd166"/>${eyes(92, 60, 11, 6)}<path d="M76,80 h32" stroke="#5b6b66" stroke-width="5"/>
      <path d="M132,104 q38,-26 44,-58 l8,4 q-2,40 -38,66Z" fill="#cfd8dc"/><circle cx="128" cy="108" r="10" fill="#d8e6dd"/>
      <path d="M56,104 q-26,16 -30,44" stroke="${d}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    mantis: `<ellipse cx="92" cy="122" rx="40" ry="52" fill="${c}"/><path d="M58,96 h68 M54,122 h76 M60,148 h64" stroke="${d}" stroke-width="7"/>
      <path d="M76,74 v-30 M108,74 v-30" stroke="${d}" stroke-width="8" stroke-linecap="round"/>${eyes(92, 38, 17, 9)}
      <circle cx="30" cy="92" r="27" fill="#ffd166"/><circle cx="154" cy="92" r="27" fill="#ffd166"/>
      <path d="M52,110 q-16,-2 -22,-18 M132,110 q16,-2 22,-18" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M78,168 q14,10 28,0" stroke="${d}" stroke-width="6" fill="none"/>`,
    mother: `<path d="M20,178 q-16,-70 22,-108 M164,178 q16,-70 -22,-108" stroke="${d}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <circle cx="92" cy="98" r="72" fill="${c}"/><circle cx="92" cy="104" r="48" fill="#2a0a18"/>
      ${teeth(52, 66, 6, 14, 24)}${teeth(58, 142, 5, 14, -22)}
      <path d="M52,40 l-8,-30 M78,30 l2,-26 M108,30 l10,-24 M132,42 l16,-24" stroke="#8a6b46" stroke-width="7" stroke-linecap="round"/>
      <circle cx="46" cy="52" r="9" fill="#ffe45e"/><circle cx="138" cy="52" r="9" fill="#ffe45e"/>
      <circle cx="46" cy="52" r="4" fill="#0b1c26"/><circle cx="138" cy="52" r="4" fill="#0b1c26"/>`,
  };
  return `<svg viewBox="0 0 184 190" class="creature-art" aria-hidden="true">${bodies[kind] || bodies.crab}</svg>`;
}

// The diver: brass helmet, glass porthole, harpoon, air hose curling up.
export function playerArt() {
  return `<svg viewBox="0 0 184 190" class="creature-art" aria-hidden="true">
    <path d="M118,34 C150,8 168,30 176,2" stroke="#3d5a4c" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M58,176 L66,104 h52 l8,72Z" fill="#7a4a2b"/><path d="M66,104 h52 l3,30 h-58Z" fill="#96603a"/>
    <rect x="60" y="132" width="64" height="13" rx="6" fill="#3a2a1c"/><rect x="84" y="131" width="16" height="15" rx="3" fill="#ffd166"/>
    <circle cx="92" cy="66" r="44" fill="#c9973f"/><circle cx="92" cy="66" r="44" fill="none" stroke="#8a6420" stroke-width="5"/>
    <circle cx="92" cy="66" r="29" fill="#123c4a"/><circle cx="92" cy="66" r="29" fill="none" stroke="#e8c877" stroke-width="5"/>
    <circle cx="92" cy="60" r="15" fill="#e8b48c"/><path d="M77,54 a15,15 0 0 1 30,0 l0,-6 a15,12 0 0 0 -30,0Z" fill="#2c2118"/>
    <circle cx="86" cy="60" r="2.6" fill="#14232e"/><circle cx="98" cy="60" r="2.6" fill="#14232e"/>
    <path d="M86,70 q6,4 12,0" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M72,44 a29,29 0 0 1 18,-12" stroke="#bfe9f5" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>
    <circle cx="50" cy="66" r="10" fill="#a87c2e"/><circle cx="134" cy="66" r="10" fill="#a87c2e"/>
    <path d="M64,112 q-30,8 -36,36" stroke="#7a4a2b" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M120,112 q26,-4 34,-26" stroke="#7a4a2b" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M154,88 L172,30 M172,30 l-11,4 M172,30 l-3,12" stroke="#cfd8dc" stroke-width="6" stroke-linecap="round"/>
    <circle cx="92" cy="18" r="8" fill="#ffe45e"/><circle cx="92" cy="18" r="17" fill="#ffe45e" opacity=".25"/>
  </svg>`;
}

// Stroke icons for card art windows, keyed by the card's icon field.
const ICON_PATHS = {
  harpoon: 'M20,78 L72,26 M72,26 l-16,2 M72,26 l-2,16 M34,64 l8,8',
  plate: 'M46,14 L76,24 v26 c0,20 -13,30 -30,36 C29,80 16,70 16,50 V24Z M46,28 v40',
  anchor: 'M46,14 v56 M28,32 h36 M18,56 a28,24 0 0 0 56,0 M18,56 l-4,-12 M18,56 l12,-4 M74,56 l4,-12 M74,56 l-12,-4',
  net: 'M18,18 h56 v56 h-56Z M18,36 h56 M18,56 h56 M36,18 v56 M56,18 v56',
  bucket: 'M24,30 h44 l-6,46 h-32Z M24,30 q22,-22 44,0 M32,48 h28',
  patch: 'M46,20 v52 M20,46 h52 M46,20 a10,10 0 1 1 0,1',
  fin: 'M16,66 C36,30 58,18 78,22 C66,44 60,62 76,78 C52,82 30,78 16,66Z',
  valve: 'M46,46 m-24,0 a24,24 0 1 0 48,0 a24,24 0 1 0 -48,0 M46,22 v48 M22,46 h48 M29,29 l34,34 M63,29 l-34,34',
  hook: 'M60,14 v38 a16,16 0 1 1 -32,0 M60,14 l-10,10 M60,14 l10,8',
  ink: 'M46,16 C60,36 70,48 70,62 a24,22 0 1 1 -48,0 C22,48 32,36 46,16Z',
  wave: 'M8,36 q13,-16 26,0 t26,0 t26,0 M8,60 q13,-16 26,0 t26,0 t26,0',
  blade: 'M22,74 C30,44 52,24 78,16 C72,44 54,66 28,78Z M22,74 l-8,8',
  lantern: 'M32,26 h28 M36,26 v40 h20 v-40 M46,36 c8,8 8,14 0,22 c-8,-8 -8,-14 0,-22 M32,74 h28',
  hose: 'M20,78 C20,40 44,54 46,34 C48,18 66,16 74,28 M74,28 l6,-10 M74,28 l-12,-2',
  bait: 'M18,46 q18,-20 38,0 q-20,20 -38,0 M56,46 l20,-16 v32Z M34,40 h.1',
  sonar: 'M20,72 a38,38 0 0 1 52,-52 M32,72 a24,24 0 0 1 32,-32 M20,72 h.1',
  coral: 'M46,80 V44 M46,58 C34,54 28,44 30,30 M46,50 C58,46 64,36 62,22 M30,30 l-8,-8 M62,22 l8,-8',
  tank: 'M36,24 h20 v52 h-20Z M40,24 v-8 h12 v8 M36,44 h20',
  charge: 'M46,22 a26,26 0 1 0 0,52 a26,26 0 1 0 0,-52 M46,22 v-10 M38,14 h16 M66,34 l12,-12',
  salt: 'M34,30 h24 l4,48 h-32Z M34,30 q12,-16 24,0 M40,52 h.1 M52,62 h.1',
  bell: 'M46,18 a26,26 0 0 1 26,26 c0,16 6,20 6,20 h-64 c0,0 6,-4 6,-20 a26,26 0 0 1 26,-26 M40,76 a6,6 0 0 0 12,0',
  tentacle: 'M30,80 C22,50 44,44 40,24 C38,12 52,8 58,18 C64,28 52,34 54,48 C56,62 70,64 72,80',
  bloom: 'M46,46 m-10,0 a10,10 0 1 0 20,0 a10,10 0 1 0 -20,0 M46,14 v18 M46,60 v18 M14,46 h18 M60,46 h18 M24,24 l12,12 M56,56 l12,12',
  shatter: 'M46,12 L56,38 L82,34 L62,52 L74,78 L46,62 L18,78 L30,52 L10,34 L36,38Z',
  cannon: 'M14,62 L62,30 l10,16 L28,76Z M24,78 a10,10 0 1 0 0,-1 M70,20 h.1',
  heart: 'M46,78 C18,56 16,34 30,24 C40,17 46,26 46,32 C46,26 52,17 62,24 C76,34 74,56 46,78Z',
};

export function cardArt(icon, rarity) {
  const hues = { starter: 205, common: 190, uncommon: 160, rare: 42 };
  const hue = hues[rarity] ?? 190;
  return `<svg viewBox="0 0 92 92" preserveAspectRatio="xMidYMid slice" class="card-art-svg" aria-hidden="true">
    <rect width="92" height="92" fill="hsl(${hue} 55% 20%)"/>
    <circle cx="46" cy="46" r="34" fill="hsl(${hue} 70% 34%)" opacity=".65"/>
    <path d="M0,74 q12,-10 24,0 t24,0 t24,0 t24,0 v18 h-96Z" fill="hsl(${hue} 65% 14%)" opacity=".8"/>
    <path d="${ICON_PATHS[icon] || ICON_PATHS.wave}" fill="none" stroke="#f2e8c9" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
