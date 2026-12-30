/**
 * Lightweight 3D-layered inline SVG hero scenes (Coral Reef, Night Sky, Koi Pond)
 * with multi-plane pointer/touch parallax and 2x2 visual theme picker thumbnails.
 */

const CORAL_SHELLS = [
  { id: 's1', x: 215, y: 238, tint: '#F0E6EE', edge: '#B6A8B8' },
  { id: 's2', x: 430, y: 248, tint: '#F5E7DE', edge: '#C5B0A4' },
  { id: 's3', x: 640, y: 236, tint: '#E8E3F2', edge: '#A8A0BD' },
  { id: 's4', x: 845, y: 246, tint: '#DCEAF2', edge: '#9BB5C6' },
  { id: 's5', x: 1025, y: 238, tint: '#F5E5DF', edge: '#C7AAA1' },
];

export const TOTAL_CORAL_SHELLS = CORAL_SHELLS.length;

function parallaxStyle(tiltX = 0, tiltY = 0, depth = 1) {
  return {
    transform: `translate3d(${(tiltX * depth).toFixed(1)}px, ${(tiltY * depth).toFixed(1)}px, 0)`,
    transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
    willChange: 'transform',
  };
}

export function CoralReefScene({ activeSky, openedShells, onToggleShell, tiltX = 0, tiltY = 0 }) {
  const palettes = {
    dawn: ['#32729C', '#20557D', '#10314E'],
    day: ['#46AFC8', '#227296', '#103B58'],
    sunset: ['#6A4E82', '#264E76', '#0E2744'],
    night: ['#0F2954', '#0D3B68', '#081E38'],
  };
  const [top, mid, bottom] = palettes[activeSky] || palettes.night;

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 54%, ${bottom} 100%)` }}
      />
      <svg
        viewBox="0 0 1200 300"
        className="absolute inset-0 w-full h-full select-none"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Interactive 3D coral reef scene — tap a shell to find its pearl"
      >
        <defs>
          <linearGradient id="reefRay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E9FF" stopOpacity={activeSky === 'day' ? 0.25 : 0.14} />
            <stop offset="100%" stopColor="#B8E9FF" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="pearlGlow" cx="34%" cy="32%" r="66%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#FFF0F8" />
            <stop offset="100%" stopColor="#C4E0F7" />
          </radialGradient>
          <radialGradient id="jellyHalo" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#8EE8FF" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#66C5F0" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#66C5F0" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Plane 1 (Deep Background): Sunlit underwater caustic shafts */}
        <g pointerEvents="none" style={parallaxStyle(tiltX, tiltY, 5)}>
          {[
            '200,0 315,0 440,260 270,260',
            '495,0 615,0 725,270 520,270',
            '785,0 890,0 1015,260 845,260',
          ].map((pts, i) => (
            <polygon key={i} points={pts} fill="url(#reefRay)" />
          ))}
        </g>

        {/* Plane 2 (Midground): Swaying kelp + 3D glowing translucent jellyfish */}
        <g pointerEvents="none" style={parallaxStyle(tiltX, tiltY, 11)}>
          {[
            { x: 96, h: 155, color: '#2F7F75', d: '0s' },
            { x: 132, h: 120, color: '#429B8E', d: '1.1s' },
            { x: 1090, h: 165, color: '#2B756D', d: '0.6s' },
            { x: 1126, h: 125, color: '#40978B', d: '1.7s' },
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
                opacity="0.65"
              />
            </g>
          ))}

          {/* Glowing Pulsing 3D Jellyfish */}
          {[
            { x: 265, y: 170, s: 1.05, delay: '0s' },
            { x: 325, y: 196, s: 0.78, delay: '1.6s' },
            { x: 575, y: 156, s: 0.96, delay: '0.9s' },
          ].map((jf, i) => (
            <g key={`jf_${i}`} transform={`translate(${jf.x}, ${jf.y}) scale(${jf.s})`}>
              <g className="animate-jelly-3d" style={{ animationDelay: jf.delay }}>
                <circle cx="0" cy="4" r="34" fill="url(#jellyHalo)" />
                <path
                  d="M -22 4 C -24 -18, 24 -18, 22 4 Q 0 12 -22 4 Z"
                  fill="rgba(166, 232, 255, 0.52)"
                  stroke="rgba(224, 248, 255, 0.68)"
                  strokeWidth="1.2"
                />
                <ellipse cx="-6" cy="-5" rx="7" ry="3.2" fill="rgba(255,255,255,0.42)" transform="rotate(-14 -6 -5)" />
                <path
                  d="M -13 8 Q -16 24 -11 36 M -5 9 Q -3 27 -7 40 M 4 9 Q 8 25 3 38 M 12 8 Q 16 23 11 35"
                  stroke="rgba(196, 242, 255, 0.5)"
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            </g>
          ))}

          {/* Distant coral mounds & pastel branching corals */}
          <path
            d="M 0 245 Q 190 218 410 238 T 840 232 T 1200 244 L 1200 300 L 0 300 Z"
            fill="#123A58"
            opacity="0.65"
          />
          <path
            d="M 155 256 C 148 228, 128 216, 122 198 M 155 256 C 160 220, 178 212, 184 190 M 155 232 C 142 224, 140 210, 146 196"
            stroke="#F29B92"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
            opacity="0.88"
          />
          <path
            d="M 960 258 C 956 228, 938 214, 934 196 M 960 258 C 966 226, 984 212, 992 194 M 960 234 C 974 226, 976 212, 970 198"
            stroke="#F5B3A4"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
            opacity="0.88"
          />
        </g>

        {/* Plane 3 (Foreground): Sandy floor + Rising Bubbles + 3D Hinged Pearl Shells */}
        <g style={parallaxStyle(tiltX, tiltY, 17)}>
          <path
            d="M -20 242 Q 300 228 620 242 T 1220 236 L 1220 310 L -20 310 Z"
            fill={activeSky === 'day' ? '#E2C8A8' : '#163D5E'}
            pointerEvents="none"
            style={{ transition: 'fill 1000ms ease' }}
          />
          <path
            d="M -20 258 Q 310 246 620 260 T 1220 252 L 1220 310 L -20 310 Z"
            fill={activeSky === 'day' ? '#CCA983' : '#102D47'}
            pointerEvents="none"
            style={{ transition: 'fill 1000ms ease' }}
          />

          {/* Rising translucent bubbles */}
          <g pointerEvents="none" fill="rgba(255,255,255,0.24)" stroke="rgba(255,255,255,0.58)" strokeWidth="1.1">
            {[
              { cx: 195, cy: 224, r: 5, d: '0s' },
              { cx: 365, cy: 230, r: 3.5, d: '1.4s' },
              { cx: 560, cy: 218, r: 6, d: '2.6s' },
              { cx: 745, cy: 226, r: 4.5, d: '0.8s' },
              { cx: 990, cy: 220, r: 5, d: '3.2s' },
              { cx: 1080, cy: 228, r: 3.5, d: '4.1s' },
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

          {/* Interactive 3D Scallop Shells */}
          {CORAL_SHELLS.map((sh) => {
            const isOpen = openedShells.includes(sh.id);
            return (
              <g
                key={sh.id}
                transform={`translate(${sh.x}, ${sh.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleShell(sh.id);
                }}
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
                <circle cx="0" cy="-4" r="34" fill="transparent" />
                <ellipse cx="0" cy="11" rx="23" ry="6.5" fill="rgba(0,0,0,0.28)" />

                {/* Bottom scallop half */}
                <path
                  d="M -21 4 Q -12 13 0 13 Q 12 13 21 4 L 16 -2 Q 0 3 -16 -2 Z"
                  fill={sh.edge}
                />

                {/* Luminous 3D Specular Pearl + Breathing Halo */}
                {isOpen && (
                  <g className="animate-pearl-pop" style={{ transformOrigin: '0px 0px' }}>
                    <circle cx="0" cy="-3" r="19" fill="rgba(255,248,252,0.42)" className="animate-pearl-halo" />
                    <circle cx="0" cy="-3" r="9.5" fill="url(#pearlGlow)" />
                    <circle cx="-3" cy="-6" r="2.4" fill="#FFFFFF" opacity="0.95" />
                    <circle cx="2" cy="-1" r="1" fill="rgba(255,255,255,0.6)" />
                  </g>
                )}

                {/* Hinged top scallop valve (3D perspective lid lift) */}
                <g
                  style={{
                    transformOrigin: '0px 3px',
                    transform: isOpen
                      ? 'translateY(-15px) rotate(-20deg) scaleY(0.68)'
                      : 'translateY(0) rotate(0deg) scaleY(1)',
                    transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <path
                    d="M -22 3 C -24 -12, -11 -22, 0 -22 C 11 -22, 24 -12, 22 3 Q 0 8 -22 3 Z"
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
                  <ellipse cx="-7" cy="-11" rx="4.5" ry="2.2" fill="rgba(255,255,255,0.45)" transform="rotate(-22 -7 -11)" />
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </>
  );
}

export function NightSkyScene({ completedCount, totalHabits, tiltX = 0, tiltY = 0 }) {
  const lanternsToShow = Math.min(Math.max(2, completedCount + 1), 7);
  const LANTERN_POS = [
    { x: 245, y: 146, d: '0s', s: 0.92 },
    { x: 380, y: 118, d: '1.2s', s: 0.74 },
    { x: 515, y: 158, d: '0.6s', s: 1.02 },
    { x: 660, y: 124, d: '2.1s', s: 0.82 },
    { x: 825, y: 152, d: '1.5s', s: 0.92 },
    { x: 965, y: 120, d: '0.3s', s: 0.76 },
    { x: 1085, y: 160, d: '2.5s', s: 0.86 },
  ];

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #0A0F28 0%, #1C2352 46%, #453F7A 82%, #6D629C 100%)',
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
            <stop offset="0%" stopColor="#FDF3C8" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#C9D8FF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C9D8FF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD28A" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Plane 1 (Deep Space): Constellations, Stars & Full Moon */}
        <g style={parallaxStyle(tiltX, tiltY, 5)}>
          <path
            d="M 210 78 L 285 60 L 340 88 L 415 58 M 915 72 L 985 96 L 1055 68 L 1110 92"
            stroke="rgba(216, 228, 255, 0.24)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
            fill="none"
          />
          {[
            [110, 48, 1.8], [160, 96, 1.3], [210, 78, 2.2], [285, 60, 2], [340, 88, 1.6],
            [415, 58, 2.1], [480, 38, 1.4], [565, 66, 1.7], [635, 36, 1.2], [705, 86, 1.5],
            [855, 52, 1.6], [915, 72, 2.2], [985, 96, 1.8], [1055, 68, 2], [1110, 92, 1.5],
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
          <g className="animate-shooting-star">
            <line x1="360" y1="38" x2="430" y2="62" stroke="rgba(255,250,224,0.8)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="430" cy="62" r="2.5" fill="#FFFFFF" />
          </g>
          <g transform="translate(745, 92)">
            <circle r="76" fill="url(#nsMoonHalo)" />
            <circle r="29" fill="#FAF2CF" />
          </g>
        </g>

        {/* Plane 2 (Midground): 3D Floating Sky Lanterns + Lake & Cottage */}
        <g style={parallaxStyle(tiltX, tiltY, 12)}>
          {LANTERN_POS.slice(0, lanternsToShow).map((ln, i) => (
            <g key={i} transform={`translate(${ln.x}, ${ln.y}) scale(${ln.s})`}>
              <g className="animate-lantern-3d" style={{ animationDelay: ln.d }}>
                <circle cx="0" cy="0" r="24" fill="url(#lanternGlow)" />
                <rect x="-8" y="-11" width="16" height="20" rx="5" fill="#FDE1A0" />
                <rect x="-5.5" y="-8" width="11" height="12" rx="3" fill="#FFF8D9" opacity="0.8" />
                <rect x="-4" y="8" width="8" height="2.5" rx="1" fill="#C97F36" />
              </g>
            </g>
          ))}
          <rect x="-20" y="190" width="1240" height="58" fill="#7D75A8" opacity="0.62" />
          <path d="M -20 226 Q 300 198 620 226 T 1220 218 L 1220 310 L -20 310 Z" fill="#2A3C42" />
          <g transform="translate(880, 186)">
            <rect x="4" y="8" width="26" height="18" rx="1.5" fill="#3D344A" />
            <polygon points="0,9 17,-3 34,9" fill="#5A4546" />
            <rect x="9" y="14" width="6" height="6" rx="1" fill="#FDE084" />
            <rect x="19" y="15" width="5" height="11" rx="1" fill="#2A2230" />
          </g>
        </g>

        {/* Plane 3 (Foreground): Deep pine ridge */}
        <g style={parallaxStyle(tiltX, tiltY, 17)}>
          <path d="M -20 246 Q 290 224 610 246 T 1220 238 L 1220 310 L -20 310 Z" fill="#18272B" />
        </g>
      </svg>
    </>
  );
}

export function KoiPondScene({ activeSky, completedCount, tiltX = 0, tiltY = 0 }) {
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
        aria-label={`3D koi pond scene with ${completedCount} blooming lotus flowers`}
      >
        {/* Plane 1: Water ripples */}
        <g style={parallaxStyle(tiltX, tiltY, 6)} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4">
          <ellipse cx="310" cy="180" rx="52" ry="18" className="animate-lake-ripple" style={{ transformOrigin: '310px 180px' }} />
          <ellipse cx="760" cy="168" rx="64" ry="20" className="animate-lake-ripple" style={{ transformOrigin: '760px 168px', animationDelay: '1.6s' }} />
          <ellipse cx="980" cy="196" rx="44" ry="14" className="animate-lake-ripple" style={{ transformOrigin: '980px 196px', animationDelay: '2.8s' }} />
        </g>

        {/* Plane 2: Swimming 3D Koi Fish */}
        <g style={parallaxStyle(tiltX, tiltY, 12)}>
          <g transform="translate(260, 175)">
            <g className="animate-koi-a">
              <ellipse cx="0" cy="12" rx="24" ry="8" fill="rgba(0,0,0,0.16)" />
              <path d="M -26 0 C -14 -12, 12 -11, 24 0 C 12 11, -14 12, -26 0 Z" fill="#F8F3EC" />
              <ellipse cx="2" cy="-2" rx="8" ry="5" fill="#E87A54" />
              <ellipse cx="-11" cy="2" rx="6" ry="4" fill="#E87A54" />
              <path d="M -24 0 Q -36 -10 -40 -12 Q -34 0 -40 12 Q -36 10 -24 0 Z" fill="#F8F3EC" opacity="0.88" />
              <circle cx="17" cy="-3.5" r="1.4" fill="#2A2220" />
              <circle cx="17" cy="3.5" r="1.4" fill="#2A2220" />
            </g>
          </g>
          <g transform="translate(760, 212)">
            <g className="animate-koi-b">
              <ellipse cx="0" cy="10" rx="20" ry="7" fill="rgba(0,0,0,0.16)" />
              <path d="M -22 0 C -11 -10, 10 -9, 20 0 C 10 9, -11 10, -22 0 Z" fill="#F5B951" />
              <ellipse cx="0" cy="-1.5" rx="6" ry="4" fill="#FFF2D6" />
              <path d="M -20 0 Q -30 -8 -34 -10 Q -28 0 -34 10 Q -30 8 -20 0 Z" fill="#F8CC79" opacity="0.85" />
              <circle cx="14" cy="-2.8" r="1.2" fill="#2A2220" />
              <circle cx="14" cy="2.8" r="1.2" fill="#2A2220" />
            </g>
          </g>
        </g>

        {/* Plane 3: Floating Lily Pads & Lotus Flowers */}
        <g style={parallaxStyle(tiltX, tiltY, 18)}>
          {lilyPads.map((pad, i) => (
            <g key={i} transform={`translate(${pad.x}, ${pad.y})`}>
              <g transform={`rotate(${pad.rot})`}>
                <ellipse cx="0" cy="4" rx={pad.r} ry={pad.r * 0.44} fill="rgba(0,0,0,0.22)" />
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
        </g>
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
            <stop offset="0%" stopColor="#1B6D94" />
            <stop offset="100%" stopColor="#0C2C4A" />
          </linearGradient>
        </defs>
        <rect width="100" height="58" fill="url(#thReef)" />
        <polygon points="28,0 44,0 56,48 30,48" fill="rgba(184,233,255,0.18)" />
        <path d="M 16 46 C 14 36, 8 32, 8 24 M 16 46 C 20 34, 24 30, 26 22" stroke="#F29B92" strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="52" cy="34" r="10" fill="rgba(255,246,252,0.88)" />
        <circle cx="49" cy="30" r="3" fill="#FFFFFF" />
        <circle cx="74" cy="22" r="4" fill="rgba(166,232,255,0.5)" />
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
