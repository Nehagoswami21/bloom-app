/**
 * Rich painterly 3D-shaded scene preview thumbnails for the 2x2+1 picker
 * (Meadow, Coral Reef, Night Sky, Koi Pond, Christmas village).
 */

export const TOTAL_CORAL_SHELLS = 8;
export const TOTAL_SCENE_ITEMS = 8;

export function SceneThumbnail({ sceneId }) {
  if (sceneId === 'coral-reef') {
    return (
      <svg viewBox="0 0 120 68" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id="thReef3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A95B8" />
            <stop offset="55%" stopColor="#124A72" />
            <stop offset="100%" stopColor="#081E36" />
          </linearGradient>
          <radialGradient id="thPearl3" cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#FCE7F3" />
            <stop offset="100%" stopColor="#BFDDF5" />
          </radialGradient>
          <linearGradient id="thShellLid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5EDF8" />
            <stop offset="100%" stopColor="#B8A9CE" />
          </linearGradient>
          <linearGradient id="thCoralL" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#B05E66" />
            <stop offset="100%" stopColor="#F2ADA6" />
          </linearGradient>
        </defs>
        <rect width="120" height="68" fill="url(#thReef3)" />
        <polygon points="36,0 56,0 74,60 32,60" fill="rgba(186,238,255,0.16)" />
        {/* Soft shaded kelp + organic branching coral silhouettes */}
        <path d="M 8 60 Q 12 46 8 34 M 106 60 Q 102 44 108 30" stroke="#2D847E" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.55" />
        <path d="M 20 58 Q 16 46 11 38 M 18 50 Q 25 41 28 31 M 20 58 Q 22 47 22 39" stroke="url(#thCoralL)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M 98 58 Q 96 47 91 39 M 98 50 Q 104 42 107 34" stroke="url(#thCoralL)" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.88" />
        <circle cx="11" cy="38" r="1.3" fill="#FFE6E0" />
        <circle cx="28" cy="31" r="1.3" fill="#FFE6E0" />
        <circle cx="91" cy="39" r="1.3" fill="#FFE6E0" />
        <circle cx="107" cy="34" r="1.2" fill="#FFE6E0" />
        {/* Subtle pulsing jellyfish */}
        <path d="M 38 25 A 6 5 0 0 1 50 25 Q 44 27 38 25 Z" fill="rgba(210,244,255,0.52)" />
        <path d="M 0 54 Q 60 46 120 54 L 120 68 L 0 68 Z" fill="#173D5E" />
        {/* Open scalloped shell cradling glowing pearl */}
        <path d="M 46 42 C 44 26, 76 26, 74 42 Z" fill="url(#thShellLid)" opacity="0.94" />
        <path d="M 52 30 L 55 42 M 60 28 L 60 42 M 68 30 L 65 42" stroke="rgba(120,104,142,0.34)" strokeWidth="0.7" />
        <circle cx="60" cy="41" r="13" fill="rgba(255,244,252,0.24)" />
        <circle cx="60" cy="41" r="6.8" fill="url(#thPearl3)" />
        <path d="M 44 43 Q 60 54 76 43 Q 60 48 44 43 Z" fill="#DDD3EC" />
      </svg>
    );
  }
  if (sceneId === 'night-sky') {
    return (
      <svg viewBox="0 0 120 68" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id="thNight3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090D24" />
            <stop offset="56%" stopColor="#1B2556" />
            <stop offset="100%" stopColor="#3B4275" />
          </linearGradient>
          <radialGradient id="thMoon3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7D8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFF7D8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="120" height="68" fill="url(#thNight3)" />
        <path d="M 0 28 Q 48 16 120 26 L 120 38 Q 52 28 0 38 Z" fill="rgba(104, 210, 215, 0.16)" />
        <circle cx="94" cy="18" r="15" fill="url(#thMoon3)" />
        <circle cx="94" cy="18" r="6" fill="#FAF2CF" />
        <path d="M 18 30 L 42 20 L 66 28 L 86 19" stroke="rgba(216,228,255,0.45)" strokeWidth="1" strokeDasharray="2 2" fill="none" />
        {[[18, 30], [42, 20], [66, 28]].map(([sx, sy], i) => (
          <path key={i} d={`M ${sx} ${sy - 4.5} L ${sx + 1.2} ${sy - 1.2} L ${sx + 4.5} ${sy} L ${sx + 1.2} ${sy + 1.2} L ${sx} ${sy + 4.5} L ${sx - 1.2} ${sy + 1.2} L ${sx - 4.5} ${sy} L ${sx - 1.2} ${sy - 1.2} Z`} fill="#FFFFFF" />
        ))}
        <polygon points="18,54 25,44 32,54" fill="#F59E42" />
        <path d="M 0 54 L 30 42 L 62 54 L 94 43 L 120 52 L 120 68 L 0 68 Z" fill="#101836" />
      </svg>
    );
  }
  if (sceneId === 'koi-pond') {
    return (
      <svg viewBox="0 0 120 68" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" aria-hidden="true">
        <defs>
          <radialGradient id="thKoi3" cx="50%" cy="48%" r="72%">
            <stop offset="0%" stopColor="#267375" />
            <stop offset="65%" stopColor="#174A54" />
            <stop offset="100%" stopColor="#0A2530" />
          </radialGradient>
          <radialGradient id="thLanternMist" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFCF70" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#E69A4C" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#E69A4C" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="120" height="68" fill="url(#thKoi3)" />
        <circle cx="30" cy="22" r="18" fill="url(#thLanternMist)" />
        <circle cx="30" cy="22" r="3" fill="#FFF3C4" />
        {/* Curved articulated Nishikigoi silhouette with flowing fins & tail */}
        <g transform="translate(64, 28) rotate(-14)">
          <path d="M -20 0 Q -27 -6 -31 -5 Q -26 0 -31 5 Q -27 6 -20 0 Z" fill="rgba(255,248,238,0.6)" />
          <ellipse cx="4" cy="-7" rx="5" ry="2.4" fill="rgba(255,248,238,0.55)" transform="rotate(-35 4 -7)" />
          <ellipse cx="4" cy="7" rx="5" ry="2.4" fill="rgba(255,248,238,0.55)" transform="rotate(35 4 7)" />
          <path d="M 16 0 C 12 -7, -6 -6, -20 0 C -6 6, 12 7, 16 0 Z" fill="#FAF4EC" />
          <ellipse cx="4" cy="-1" rx="4.2" ry="3.4" fill="#E35939" />
          <ellipse cx="-8" cy="1" rx="3.2" ry="2.5" fill="#E35939" />
        </g>
        {/* Layered notched lily pads + lotus blooms */}
        <path d="M 88 47 L 101 44 A 13.5 7 0 1 1 98 41 Z" fill="#46855D" />
        <path d="M 88 46 C 84 42, 84 37, 88 34 C 92 37, 92 42, 88 46 Z" fill="#FCE2EC" />
        <path d="M 88 46 C 82 43, 81 38, 84 36 C 87 38, 88 42, 88 46 Z" fill="#F3A6C0" />
        <path d="M 88 46 C 94 43, 95 38, 92 36 C 89 38, 88 42, 88 46 Z" fill="#F3A6C0" />
        <circle cx="88" cy="44" r="1.8" fill="#F7C958" />
        <path d="M 26 52 L 37 50 A 11 5.5 0 1 1 35 47 Z" fill="#529166" />
        <circle cx="26" cy="49" r="3.4" fill="#FBD7E4" />
      </svg>
    );
  }
  if (sceneId === 'winter-village') {
    return (
      <svg viewBox="0 0 220 68" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id="thWinter3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E2448" />
            <stop offset="56%" stopColor="#5D5988" />
            <stop offset="100%" stopColor="#AEB8D4" />
          </linearGradient>
        </defs>
        <rect width="220" height="68" fill="url(#thWinter3)" />
        <path d="M 0 12 Q 110 30 220 12" stroke="rgba(255,244,214,0.52)" strokeWidth="1.2" fill="none" />
        {[28, 60, 96, 130, 166, 196].map((x, i) => {
          const y = 12 + Math.sin((x / 220) * Math.PI) * 18;
          const cols = ['#FFD782', '#FFB7B2', '#A8E6CF', '#B9D8FF', '#FFE6A7'];
          return (
            <g key={x}>
              <circle cx={x} cy={y + 4} r="7.5" fill={cols[i % cols.length]} opacity="0.42" />
              <circle cx={x} cy={y + 4} r="2.6" fill="#FFF9E6" />
            </g>
          );
        })}
        <path d="M -4 48 Q 60 34 125 48 T 224 44 L 224 72 L -4 72 Z" fill="#D5E0EF" />
        <path d="M -4 56 Q 82 48 158 57 T 224 54 L 224 72 L -4 72 Z" fill="#EEF3FA" />
        {[46, 86].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 46)`}>
            <rect x="-10" y="-6" width="20" height="14" fill="#4E4454" />
            <polygon points="-13,-5 0,-18 13,-5" fill="#F2F6FC" />
            <rect x="-4" y="-2" width="7" height="6" fill="#FFD980" />
          </g>
        ))}
        <g transform="translate(168, 53)">
          <polygon points="0,-34 -15,0 15,0" fill="#1E463F" />
          <polygon points="0,-34 -9,-17 9,-17" fill="#E9F2FA" opacity="0.88" />
          <circle cx="-5" cy="-10" r="1.4" fill="#FFD782" />
          <circle cx="5" cy="-13" r="1.4" fill="#FFB3AE" />
          <circle cx="0" cy="-34" r="2.8" fill="#FFE08C" />
        </g>
      </svg>
    );
  }
  // Meadow default
  return (
    <svg viewBox="0 0 120 68" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" aria-hidden="true">
      <defs>
        <linearGradient id="thMeadow3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#569BD8" />
          <stop offset="56%" stopColor="#A9D4F2" />
          <stop offset="100%" stopColor="#EBF5FA" />
        </linearGradient>
      </defs>
      <rect width="120" height="68" fill="url(#thMeadow3)" />
      <circle cx="78" cy="18" r="14" fill="rgba(255,238,176,0.45)" />
      <circle cx="78" cy="18" r="7" fill="#FFF2B8" />
      <path d="M 0 42 Q 36 33 68 41 T 120 39 L 120 46 L 0 46 Z" fill="#92BAB4" />
      <rect x="0" y="42" width="120" height="12" fill="#9FD0EC" />
      <path d="M 0 49 Q 55 41 120 47 L 120 68 L 0 68 Z" fill="#77B07B" />
      <path d="M 0 56 Q 65 49 120 55 L 120 68 L 0 68 Z" fill="#4D8558" />
      {/* Tiny cottage + pine + dainty multi-petal wildflowers */}
      <rect x="92" y="38" width="9" height="8" fill="#F2E4D2" />
      <polygon points="90,39 96.5,33 103,39" fill="#BA5A4A" />
      <polygon points="14,49 18,36 22,49" fill="#326344" />
      {[[30, 56, '#F4A9BC'], [56, 58, '#F2BCA9'], [76, 55, '#9EA9EE']].map(([fx, fy, col], i) => (
        <g key={i} transform={`translate(${fx}, ${fy})`}>
          <line x1="0" y1="0" x2="0" y2="7" stroke="#3E7349" strokeWidth="1.1" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="0" cy="-2.1" rx="1.2" ry="1.9" fill={col} transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="1.1" fill="#FCE28E" />
        </g>
      ))}
    </svg>
  );
}
