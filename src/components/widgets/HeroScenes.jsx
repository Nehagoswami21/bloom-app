/**
 * Lightweight inline SVG hero scenes (Coral Reef, Night Sky, Koi Pond)
 * and 2x2 visual theme picker thumbnails for Bloom's calm mobile Today view.
 */

const CORAL_SHELLS = [
  { id: 's1', x: 215, y: 248, tint: '#F4C7B8', edge: '#D9937E' },
  { id: 's2', x: 430, y: 256, tint: '#F6DFD2', edge: '#D8B19D' },
  { id: 's3', x: 640, y: 245, tint: '#E8C6DF', edge: '#BD8EB2' },
  { id: 's4', x: 845, y: 254, tint: '#CBE2EC', edge: '#8EB5C6' },
  { id: 's5', x: 1025, y: 246, tint: '#F7D2C0', edge: '#DC9F82' },
];

export const TOTAL_CORAL_SHELLS = CORAL_SHELLS.length;

export function CoralReefScene({ activeSky, openedShells, onToggleShell }) {
  const palettes = {
    dawn: ['#88D4E6', '#4CA9BE', '#236E87'],
    day: ['#7AD8E6', '#3BA3BE', '#1E617C'],
    sunset: ['#C98DA8', '#4F779A', '#1B4363'],
    night: ['#152942', '#123854', '#0B1F34'],
  };
  const [top, mid, bottom] = palettes[activeSky] || palettes.day;

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 52%, ${bottom} 100%)` }}
      />
      <svg
        viewBox="0 0 1200 300"
        className="absolute inset-0 w-full h-full select-none"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Interactive coral reef scene — tap a shell to find its pearl"
      >
        <defs>
          <linearGradient id="reefRay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={activeSky === 'night' ? 0.06 : 0.24} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="pearlGlow" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FFF0F6" />
            <stop offset="100%" stopColor="#D7E6F5" />
          </radialGradient>
        </defs>

        {/* Sunlit underwater caustic shafts */}
        <g pointerEvents="none">
          {[
            '220,0 320,0 440,260 280,260',
            '500,0 610,0 710,270 530,270',
            '790,0 885,0 1000,260 850,260',
          ].map((pts, i) => (
            <polygon key={i} points={pts} fill="url(#reefRay)" />
          ))}
        </g>

        {/* Gentle swaying kelp strands */}
        <g pointerEvents="none">
          {[
            { x: 96, h: 155, color: '#398A7A', d: '0s' },
            { x: 132, h: 120, color: '#4DA18E', d: '1.1s' },
            { x: 1090, h: 165, color: '#347E72', d: '0.6s' },
            { x: 1126, h: 125, color: '#4AA08E', d: '1.7s' },
          ].map((k, i) => (
            <g
              key={i}
              transform={`translate(${k.x}, 270)`}
              className="animate-kelp-sway"
              style={{ transformOrigin: '0px 0px', animationDelay: k.d }}
            >
              <path
                d={`M 0 0 Q -14 ${-k.h * 0.35} 6 ${-k.h * 0.65} T -4 ${-k.h}`}
                stroke={k.color}
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                opacity="0.72"
              />
            </g>
          ))}
        </g>

        {/* Distant coral mounds */}
        <g pointerEvents="none">
          <path
            d="M 0 245 Q 190 218 410 238 T 840 232 T 1200 244 L 1200 300 L 0 300 Z"
            fill="#1E5A70"
            opacity="0.55"
          />
          {/* Branching pastel corals */}
          <path
            d="M 155 256 C 148 228, 128 216, 122 198 M 155 256 C 160 220, 178 212, 184 190 M 155 232 C 142 224, 140 210, 146 196"
            stroke="#F29B92"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            opacity="0.92"
          />
          <path
            d="M 960 258 C 956 228, 938 214, 934 196 M 960 258 C 966 226, 984 212, 992 194 M 960 234 C 974 226, 976 212, 970 198"
            stroke="#F5B3A4"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />
          {/* Rounded brain coral accents */}
          <ellipse cx="328" cy="242" rx="34" ry="20" fill="#E6A9C6" opacity="0.82" />
          <ellipse cx="745" cy="244" rx="40" ry="21" fill="#F0B598" opacity="0.8" />
        </g>

        {/* Sandy ocean floor */}
        <path
          d="M 0 248 Q 300 236 620 248 T 1200 242 L 1200 300 L 0 300 Z"
          fill={activeSky === 'night' ? '#364E63' : '#E7CFAF'}
          pointerEvents="none"
          style={{ transition: 'fill 1000ms ease' }}
        />
        <path
          d="M 0 264 Q 310 252 620 266 T 1200 258 L 1200 300 L 0 300 Z"
          fill={activeSky === 'night' ? '#2B4052' : '#D9BC98'}
          pointerEvents="none"
          style={{ transition: 'fill 1000ms ease' }}
        />

        {/* Subtle swimming silhouettes */}
        <g pointerEvents="none" opacity="0.58">
          <g transform="translate(260, 145)">
            <g className="animate-koi-a">
              <ellipse cx="0" cy="0" rx="14" ry="7" fill="#FAD2A6" />
              <polygon points="-13,0 -23,-6 -23,6" fill="#F6B985" />
            </g>
          </g>
          <g transform="translate(760, 128)">
            <g className="animate-koi-b">
              <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#F9C5D1" />
              <polygon points="-10,0 -19,-5 -19,5" fill="#F29EB3" />
            </g>
          </g>
        </g>

        {/* Rising translucent bubbles */}
        <g pointerEvents="none" fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.55)" strokeWidth="1">
          {[
            { cx: 195, cy: 230, r: 5, d: '0s' },
            { cx: 365, cy: 238, r: 3.5, d: '1.4s' },
            { cx: 560, cy: 225, r: 6, d: '2.6s' },
            { cx: 790, cy: 232, r: 4, d: '0.8s' },
            { cx: 990, cy: 228, r: 5, d: '3.2s' },
            { cx: 1080, cy: 235, r: 3.5, d: '4.1s' },
          ].map((b, i) => (
            <circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r={b.r}
              className="animate-bubble-rise"
              style={{ animationDelay: b.d }}
            />
          ))}
        </g>

        {/* Interactive Clickable Seashells — Tap to reveal glowing pearl! */}
        {CORAL_SHELLS.map((sh) => {
          const isOpen = openedShells.includes(sh.id);
          return (
            <g
              key={sh.id}
              transform={`translate(${sh.x}, ${sh.y})`}
              onClick={() => onToggleShell(sh.id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={isOpen ? 'Opened shell with glowing pearl' : 'Tap shell to find its pearl'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleShell(sh.id);
                }
              }}
            >
              {/* Generous touch target */}
              <circle cx="0" cy="-4" r="32" fill="transparent" />
              {/* Soft sand shadow */}
              <ellipse cx="0" cy="11" rx="22" ry="6" fill="rgba(0,0,0,0.18)" />

              {/* Bottom scallop half */}
              <path
                d="M -20 4 Q -12 13 0 13 Q 12 13 20 4 L 16 -2 Q 0 3 -16 -2 Z"
                fill={sh.edge}
              />

              {/* Luminous Pearl revealed when opened */}
              {isOpen && (
                <g className="animate-pearl-pop" style={{ transformOrigin: '0px 0px' }}>
                  <circle cx="0" cy="-2" r="16" fill="rgba(255,248,252,0.35)" />
                  <circle cx="0" cy="-2" r="8.5" fill="url(#pearlGlow)" />
                  <circle cx="-2.6" cy="-4.8" r="2.1" fill="#FFFFFF" opacity="0.9" />
                </g>
              )}

              {/* Hinged top scallop valve */}
              <g
                style={{
                  transformOrigin: '0px 3px',
                  transform: isOpen ? 'translateY(-13px) rotate(-18deg) scaleY(0.76)' : 'translateY(0) rotate(0deg)',
                  transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <path
                  d="M -21 3 C -23 -12, -11 -22, 0 -22 C 11 -22, 23 -12, 21 3 Q 0 8 -21 3 Z"
                  fill={sh.tint}
                  stroke={sh.edge}
                  strokeWidth="1.4"
                />
                <path
                  d="M -10 -16 L -4 3 M 0 -20 L 0 4 M 10 -16 L 4 3"
                  stroke={sh.edge}
                  strokeWidth="1.1"
                  opacity="0.55"
                />
              </g>
            </g>
          );
        })}
      </svg>
    </>
  );
}

export function NightSkyScene({ completedCount, totalHabits }) {
  const lanternsToShow = Math.min(Math.max(1, completedCount), 7);
  const LANTERN_POS = [
    { x: 185, y: 158, d: '0s', s: 0.9 },
    { x: 340, y: 122, d: '1.2s', s: 0.72 },
    { x: 495, y: 168, d: '0.6s', s: 1 },
    { x: 655, y: 132, d: '2.1s', s: 0.8 },
    { x: 825, y: 162, d: '1.5s', s: 0.92 },
    { x: 965, y: 128, d: '0.3s', s: 0.76 },
    { x: 1090, y: 170, d: '2.5s', s: 0.85 },
  ];

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #070B1E 0%, #121B42 46%, #1D2D5E 78%, #2C3D6E 100%)',
        }}
      />
      <svg
        viewBox="0 0 1200 300"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Night sky panorama with ${completedCount} of ${totalHabits} sky lanterns lit`}
      >
        <defs>
          <radialGradient id="nsMoonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDF3C8" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#C9D8FF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C9D8FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD28A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Constellation linework */}
        <path
          d="M 210 78 L 285 60 L 340 88 L 415 58 M 915 72 L 985 96 L 1055 68 L 1110 92"
          stroke="rgba(196, 214, 255, 0.22)"
          strokeWidth="1.2"
          strokeDasharray="3 4"
          fill="none"
        />

        {/* Twinkling stars */}
        {[
          [110, 48, 1.8], [160, 96, 1.3], [210, 78, 2.2], [285, 60, 2], [340, 88, 1.6],
          [415, 58, 2.1], [480, 38, 1.4], [565, 66, 1.7], [635, 36, 1.2], [705, 86, 1.5],
          [855, 52, 1.6], [915, 72, 2.2], [985, 96, 1.8], [1055, 68, 2], [1110, 92, 1.5],
          [1155, 44, 1.3], [60, 128, 1.2],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="#FFF9E6"
            className="animate-twinkle"
            style={{ animationDelay: `${(i * 0.37) % 3}s` }}
          />
        ))}

        {/* Shooting star */}
        <g className="animate-shooting-star">
          <line x1="360" y1="38" x2="430" y2="62" stroke="rgba(255,250,224,0.8)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="430" cy="62" r="2.5" fill="#FFFFFF" />
        </g>

        {/* Crescent moon & halo */}
        <g transform="translate(790, 84)">
          <circle r="76" fill="url(#nsMoonHalo)" />
          <circle r="28" fill="#FAF1C8" />
          <circle cx="11" cy="-8" r="24" fill="#111A3D" />
        </g>

        {/* Glowing Sky Lanterns (more light up as habits bloom) */}
        {completedCount > 0 &&
          LANTERN_POS.slice(0, lanternsToShow).map((ln, i) => (
            <g
              key={i}
              transform={`translate(${ln.x}, ${ln.y}) scale(${ln.s})`}
            >
              <g className="animate-lantern-float" style={{ animationDelay: ln.d }}>
                <circle cx="0" cy="0" r="22" fill="url(#lanternGlow)" />
                <rect x="-8" y="-11" width="16" height="20" rx="5" fill="#FDE1A0" />
                <rect x="-6" y="-8" width="12" height="12" rx="3" fill="#FFF7D6" opacity="0.7" />
                <rect x="-4" y="8" width="8" height="2.5" rx="1" fill="#C97F36" />
              </g>
            </g>
          ))}

        {/* Layered silhouette mountains & horizon haze */}
        <path
          d="M 0 232 L 150 184 L 310 220 L 490 176 L 675 218 L 860 182 L 1030 218 L 1200 186 L 1200 300 L 0 300 Z"
          fill="#162145"
        />
        <path
          d="M 0 252 Q 290 224 600 246 T 1200 238 L 1200 300 L 0 300 Z"
          fill="#0F1733"
        />
      </svg>
    </>
  );
}

export function KoiPondScene({ activeSky, completedCount }) {
  const palettes = {
    dawn: ['#6BB5B3', '#3D8890', '#245863'],
    day: ['#4FB0A8', '#2E8684', '#1A5359'],
    sunset: ['#8D8AA6', '#466D7C', '#1D3E4C'],
    night: ['#1B3C49', '#122C3A', '#0A1A25'],
  };
  const [top, mid, bottom] = palettes[activeSky] || palettes.day;

  const lilyPads = [
    { x: 165, y: 215, r: 34, rot: 25, bloom: completedCount >= 1 },
    { x: 380, y: 242, r: 28, rot: -40, bloom: completedCount >= 2 },
    { x: 645, y: 222, r: 36, rot: 140, bloom: completedCount >= 3 },
    { x: 890, y: 238, r: 30, rot: -15, bloom: completedCount >= 4 },
    { x: 1055, y: 210, r: 34, rot: 85, bloom: completedCount >= 5 },
  ];

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${bottom} 100%)` }}
      />
      <svg
        viewBox="0 0 1200 300"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Koi pond scene with ${completedCount} blooming lotus flowers`}
      >
        {/* Expanding gentle water ripples */}
        <g fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
          <ellipse cx="310" cy="180" rx="52" ry="18" className="animate-lake-ripple" style={{ transformOrigin: '310px 180px' }} />
          <ellipse cx="760" cy="168" rx="64" ry="20" className="animate-lake-ripple" style={{ transformOrigin: '760px 168px', animationDelay: '1.6s' }} />
          <ellipse cx="980" cy="196" rx="44" ry="14" className="animate-lake-ripple" style={{ transformOrigin: '980px 196px', animationDelay: '2.8s' }} />
        </g>

        {/* Swimming Koi Fish A (warm coral & cream) */}
        <g transform="translate(260, 175)">
          <g className="animate-koi-a">
            <path d="M -26 0 C -14 -12, 12 -11, 24 0 C 12 11, -14 12, -26 0 Z" fill="#F8F3EC" />
            <ellipse cx="2" cy="-2" rx="8" ry="5" fill="#E87A54" />
            <ellipse cx="-11" cy="2" rx="6" ry="4" fill="#E87A54" />
            <path d="M -24 0 Q -36 -10 -40 -12 Q -34 0 -40 12 Q -36 10 -24 0 Z" fill="#F8F3EC" opacity="0.88" />
            <circle cx="17" cy="-3.5" r="1.4" fill="#2A2220" />
            <circle cx="17" cy="3.5" r="1.4" fill="#2A2220" />
          </g>
        </g>

        {/* Swimming Koi Fish B (golden amber) */}
        <g transform="translate(760, 212)">
          <g className="animate-koi-b">
            <path d="M -22 0 C -11 -10, 10 -9, 20 0 C 10 9, -11 10, -22 0 Z" fill="#F5B951" />
            <ellipse cx="0" cy="-1.5" rx="6" ry="4" fill="#FFF2D6" />
            <path d="M -20 0 Q -30 -8 -34 -10 Q -28 0 -34 10 Q -30 8 -20 0 Z" fill="#F8CC79" opacity="0.85" />
            <circle cx="14" cy="-2.8" r="1.2" fill="#2A2220" />
            <circle cx="14" cy="2.8" r="1.2" fill="#2A2220" />
          </g>
        </g>

        {/* Floating Lily Pads & Lotus Flowers */}
        {lilyPads.map((pad, i) => (
          <g key={i} transform={`translate(${pad.x}, ${pad.y})`}>
            <g transform={`rotate(${pad.rot})`}>
              <ellipse cx="0" cy="3" rx={pad.r} ry={pad.r * 0.44} fill="rgba(0,0,0,0.16)" />
              <path
                d={`M 0 0 L ${pad.r} -4 A ${pad.r} ${pad.r * 0.45} 0 1 1 ${pad.r * 0.72} -${pad.r * 0.3} Z`}
                fill={i % 2 === 0 ? '#5FA06F' : '#4E8E62'}
              />
            </g>
            {pad.bloom && (
              <g transform="translate(2, -5)">
                <g className="animate-bloom-pop" style={{ transformOrigin: '0px 0px' }}>
                  {[-36, -18, 0, 18, 36].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="0"
                      cy="-8"
                      rx="5"
                      ry="9.5"
                      fill={deg === 0 ? '#FCE0EA' : '#F4A9C1'}
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  <circle cx="0" cy="-3" r="4" fill="#F5C958" />
                </g>
              </g>
            )}
          </g>
        ))}

        {/* Soft shoreline stones edge */}
        <path
          d="M 0 264 Q 300 250 620 264 T 1200 258 L 1200 300 L 0 300 Z"
          fill="rgba(16, 48, 52, 0.35)"
        />
      </svg>
    </>
  );
}

/** Mini 2×2 visual preview thumbnails inside the palette popover */
export function SceneThumbnail({ sceneId }) {
  if (sceneId === 'coral-reef') {
    return (
      <svg viewBox="0 0 100 58" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="thReef" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7AD8E6" />
            <stop offset="100%" stopColor="#1E617C" />
          </linearGradient>
        </defs>
        <rect width="100" height="58" fill="url(#thReef)" />
        <polygon points="28,0 44,0 56,48 30,48" fill="rgba(255,255,255,0.2)" />
        <path d="M 16 46 C 14 36, 8 32, 8 24 M 16 46 C 20 34, 24 30, 26 22" stroke="#F29B92" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M 0 46 Q 50 40 100 46 L 100 58 L 0 58 Z" fill="#E7CFAF" />
        <circle cx="52" cy="43" r="5" fill="#F4C7B8" />
        <circle cx="52" cy="43" r="2" fill="#FFFFFF" />
        <circle cx="74" cy="24" r="2.2" fill="rgba(255,255,255,0.5)" />
      </svg>
    );
  }
  if (sceneId === 'night-sky') {
    return (
      <svg viewBox="0 0 100 58" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="thNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090D22" />
            <stop offset="100%" stopColor="#263B6C" />
          </linearGradient>
        </defs>
        <rect width="100" height="58" fill="url(#thNight)" />
        <circle cx="72" cy="18" r="8" fill="#FAF1C8" />
        <circle cx="76" cy="15" r="7" fill="#131E46" />
        <circle cx="22" cy="16" r="1.4" fill="#FFF9E6" />
        <circle cx="38" cy="12" r="1.1" fill="#FFF9E6" />
        <circle cx="50" cy="22" r="1.5" fill="#FFF9E6" />
        <rect x="28" y="28" width="6" height="7" rx="2" fill="#FDE1A0" />
        <path d="M 0 44 L 24 34 L 48 44 L 74 36 L 100 44 L 100 58 L 0 58 Z" fill="#0F1733" />
      </svg>
    );
  }
  if (sceneId === 'koi-pond') {
    return (
      <svg viewBox="0 0 100 58" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="thKoi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4FB0A8" />
            <stop offset="100%" stopColor="#1A5359" />
          </linearGradient>
        </defs>
        <rect width="100" height="58" fill="url(#thKoi)" />
        <ellipse cx="48" cy="28" rx="16" ry="5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <ellipse cx="38" cy="24" rx="9" ry="4" fill="#F8F3EC" />
        <ellipse cx="38" cy="24" rx="3.5" ry="2.2" fill="#E87A54" />
        <ellipse cx="68" cy="40" rx="12" ry="5.5" fill="#5FA06F" />
        <circle cx="68" cy="38" r="4" fill="#F4A9C1" />
        <circle cx="68" cy="38" r="1.6" fill="#F5C958" />
      </svg>
    );
  }
  // Meadow default thumbnail
  return (
    <svg viewBox="0 0 100 58" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="thMeadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#68ADE3" />
          <stop offset="100%" stopColor="#D4ECF8" />
        </linearGradient>
      </defs>
      <rect width="100" height="58" fill="url(#thMeadow)" />
      <circle cx="66" cy="16" r="7" fill="#FFE082" />
      <rect x="0" y="34" width="100" height="10" fill="#A9D5EC" />
      <path d="M 0 40 Q 45 34 100 40 L 100 58 L 0 58 Z" fill="#7BB07E" />
      <path d="M 0 46 Q 55 40 100 46 L 100 58 L 0 58 Z" fill="#558B60" />
      <circle cx="24" cy="45" r="3" fill="#F4A9BC" />
      <circle cx="48" cy="47" r="3" fill="#F2BCA9" />
      <circle cx="76" cy="45" r="3" fill="#A7B4F2" />
    </svg>
  );
}
