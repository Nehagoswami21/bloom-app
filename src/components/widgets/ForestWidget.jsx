import { Flame, Snowflake } from 'lucide-react';
import { resolveSeason, SEASONS, useBloom } from '../../context/BloomContext';

const SEASON_CANOPY_COLORS = {
  spring: {
    leafDark: '#4C8C5D',
    leafLight: '#6EB080',
    primary: '#F4A9BC',
    secondary: '#F9D0DC',
    highlight: '#FFF4F6',
    hillOuter: '#A8D5AE',
    hillInner: '#72B87A',
    barFrom: '#4C8C5D',
    barTo: '#6EB080',
  },
  monsoon: {
    leafDark: '#2A6B46',
    leafLight: '#49986A',
    primary: '#5BAE7D',
    secondary: '#87CFA2',
    highlight: '#DCF3E4',
    hillOuter: '#84BE96',
    hillInner: '#4F9768',
    barFrom: '#2F7D53',
    barTo: '#5BAE7D',
  },
  autumn: {
    leafDark: '#9A4B2E',
    leafLight: '#C8783D',
    primary: '#DF7A4B',
    secondary: '#EEAC56',
    highlight: '#F8D482',
    hillOuter: '#C9B387',
    hillInner: '#9D834E',
    barFrom: '#B85A34',
    barTo: '#E89D45',
  },
  winter: {
    leafDark: '#4A6E6B',
    leafLight: '#739B97',
    primary: '#97B8C4',
    secondary: '#C7DCE6',
    highlight: '#F4FAFD',
    hillOuter: '#C5D8E2',
    hillInner: '#9BB5C4',
    barFrom: '#58828E',
    barTo: '#8CB6C7',
  },
};

function mapCanopyColor(originalFill, palette) {
  if (originalFill === '#4C8C5D') return palette.leafDark;
  if (originalFill === '#6EB080') return palette.leafLight;
  if (originalFill === '#F4A9BC') return palette.primary;
  if (originalFill === '#F9D0DC') return palette.secondary;
  return palette.highlight;
}

// 100 matte, small tilted ellipses forming a puffy, asymmetric watercolor cherry blossom dome:
// ~40% Blush pink (#F4A9BC), ~25% Soft petal pink (#F9D0DC),
// ~20% Sage/Forest green (#6EB080 / #4C8C5D), ~15% Warm off-white (#FFF4F6).
// Intentional inner fork gaps reveal the curved matte #7A5B47 branches underneath.
const WATERCOLOR_CANOPY = [
  // --- 20 Sage & Forest Green Leaves (20%: back/depth + outer & inner leaf accents) ---
  { cx: 56, cy: 158, rx: 12, ry: 7.5, rot: -26, fill: '#4C8C5D', op: 0.94 },
  { cx: 74, cy: 128, rx: 13, ry: 8, rot: -18, fill: '#6EB080', op: 0.95 },
  { cx: 96, cy: 96, rx: 13, ry: 8.5, rot: -22, fill: '#4C8C5D', op: 0.92 },
  { cx: 126, cy: 70, rx: 13, ry: 8, rot: -14, fill: '#6EB080', op: 0.94 },
  { cx: 162, cy: 56, rx: 14, ry: 8.5, rot: 4, fill: '#4C8C5D', op: 0.92 },
  { cx: 202, cy: 58, rx: 13, ry: 8, rot: 14, fill: '#6EB080', op: 0.95 },
  { cx: 238, cy: 72, rx: 13, ry: 8.5, rot: 22, fill: '#4C8C5D', op: 0.92 },
  { cx: 270, cy: 98, rx: 13, ry: 8, rot: 26, fill: '#6EB080', op: 0.95 },
  { cx: 294, cy: 132, rx: 12, ry: 7.5, rot: 22, fill: '#4C8C5D', op: 0.94 },
  { cx: 302, cy: 164, rx: 11.5, ry: 7, rot: 30, fill: '#6EB080', op: 0.94 },
  { cx: 92, cy: 174, rx: 12, ry: 7.5, rot: -16, fill: '#6EB080', op: 0.94 },
  { cx: 120, cy: 134, rx: 12, ry: 7.5, rot: -20, fill: '#4C8C5D', op: 0.92 },
  { cx: 146, cy: 102, rx: 12, ry: 7.5, rot: -8, fill: '#6EB080', op: 0.94 },
  { cx: 186, cy: 94, rx: 12.5, ry: 7.5, rot: 10, fill: '#4C8C5D', op: 0.92 },
  { cx: 222, cy: 106, rx: 12, ry: 7.5, rot: 18, fill: '#6EB080', op: 0.94 },
  { cx: 256, cy: 138, rx: 12, ry: 7.5, rot: 16, fill: '#4C8C5D', op: 0.92 },
  { cx: 276, cy: 172, rx: 11.5, ry: 7, rot: 20, fill: '#6EB080', op: 0.94 },
  { cx: 68, cy: 184, rx: 11, ry: 7, rot: -28, fill: '#4C8C5D', op: 0.94 },
  { cx: 162, cy: 126, rx: 10.5, ry: 6.5, rot: -12, fill: '#6EB080', op: 0.92 },
  { cx: 208, cy: 132, rx: 10.5, ry: 6.5, rot: 22, fill: '#6EB080', op: 0.92 },

  // --- 40 Blush Pink Petals (40%: #F4A9BC main puffy dome mass) ---
  { cx: 58, cy: 146, rx: 13, ry: 8.5, rot: -24, fill: '#F4A9BC', op: 0.94 },
  { cx: 62, cy: 172, rx: 12.5, ry: 8, rot: -32, fill: '#F4A9BC', op: 0.95 },
  { cx: 78, cy: 116, rx: 14, ry: 9, rot: -20, fill: '#F4A9BC', op: 0.95 },
  { cx: 82, cy: 158, rx: 13.5, ry: 8.5, rot: -14, fill: '#F4A9BC', op: 0.92 },
  { cx: 98, cy: 138, rx: 13.5, ry: 9, rot: -18, fill: '#F4A9BC', op: 0.94 },
  { cx: 106, cy: 112, rx: 14, ry: 9, rot: -22, fill: '#F4A9BC', op: 0.96 },
  { cx: 110, cy: 86, rx: 14, ry: 9, rot: -16, fill: '#F4A9BC', op: 0.95 },
  { cx: 104, cy: 168, rx: 12.5, ry: 8, rot: -10, fill: '#F4A9BC', op: 0.92 },
  { cx: 126, cy: 152, rx: 12, ry: 7.8, rot: -18, fill: '#F4A9BC', op: 0.91 },
  { cx: 130, cy: 96, rx: 14, ry: 9, rot: -12, fill: '#F4A9BC', op: 0.96 },
  { cx: 138, cy: 66, rx: 14, ry: 9, rot: -8, fill: '#F4A9BC', op: 0.95 },
  { cx: 148, cy: 120, rx: 13, ry: 8.5, rot: -14, fill: '#F4A9BC', op: 0.93 },
  { cx: 158, cy: 82, rx: 14.5, ry: 9.5, rot: -4, fill: '#F4A9BC', op: 0.95 },
  { cx: 168, cy: 52, rx: 14, ry: 9, rot: 4, fill: '#F4A9BC', op: 0.95 },
  { cx: 176, cy: 106, rx: 13.5, ry: 8.5, rot: 8, fill: '#F4A9BC', op: 0.92 },
  { cx: 186, cy: 68, rx: 14.5, ry: 9.5, rot: 6, fill: '#F4A9BC', op: 0.95 },
  { cx: 196, cy: 48, rx: 13.5, ry: 8.5, rot: 10, fill: '#F4A9BC', op: 0.94 },
  { cx: 204, cy: 92, rx: 14, ry: 9, rot: 12, fill: '#F4A9BC', op: 0.94 },
  { cx: 218, cy: 64, rx: 14, ry: 9, rot: 16, fill: '#F4A9BC', op: 0.95 },
  { cx: 224, cy: 122, rx: 13, ry: 8.5, rot: 18, fill: '#F4A9BC', op: 0.92 },
  { cx: 238, cy: 86, rx: 14.5, ry: 9.5, rot: 20, fill: '#F4A9BC', op: 0.95 },
  { cx: 248, cy: 66, rx: 13, ry: 8.5, rot: 24, fill: '#F4A9BC', op: 0.94 },
  { cx: 248, cy: 112, rx: 13.5, ry: 8.5, rot: 22, fill: '#F4A9BC', op: 0.94 },
  { cx: 262, cy: 90, rx: 14, ry: 9, rot: 26, fill: '#F4A9BC', op: 0.95 },
  { cx: 266, cy: 152, rx: 13, ry: 8.5, rot: 18, fill: '#F4A9BC', op: 0.93 },
  { cx: 278, cy: 118, rx: 14, ry: 9, rot: 28, fill: '#F4A9BC', op: 0.95 },
  { cx: 286, cy: 146, rx: 13.5, ry: 8.5, rot: 26, fill: '#F4A9BC', op: 0.95 },
  { cx: 294, cy: 174, rx: 12.5, ry: 8, rot: 24, fill: '#F4A9BC', op: 0.94 },
  { cx: 306, cy: 154, rx: 12, ry: 7.8, rot: 32, fill: '#F4A9BC', op: 0.92 },
  { cx: 240, cy: 162, rx: 12.5, ry: 8, rot: 14, fill: '#F4A9BC', op: 0.91 },
  { cx: 88, cy: 186, rx: 11.5, ry: 7.5, rot: -20, fill: '#F4A9BC', op: 0.92 },
  { cx: 268, cy: 186, rx: 11.5, ry: 7.5, rot: 18, fill: '#F4A9BC', op: 0.92 },
  { cx: 120, cy: 66, rx: 12, ry: 8, rot: -16, fill: '#F4A9BC', op: 0.93 },
  { cx: 154, cy: 52, rx: 12, ry: 7.8, rot: -6, fill: '#F4A9BC', op: 0.93 },
  { cx: 226, cy: 54, rx: 12, ry: 7.8, rot: 14, fill: '#F4A9BC', op: 0.92 },
  { cx: 74, cy: 138, rx: 12.5, ry: 8, rot: -24, fill: '#F4A9BC', op: 0.94 },
  { cx: 288, cy: 122, rx: 12, ry: 7.8, rot: 30, fill: '#F4A9BC', op: 0.93 },
  { cx: 134, cy: 128, rx: 11.5, ry: 7.5, rot: -10, fill: '#F4A9BC', op: 0.9 },
  { cx: 236, cy: 138, rx: 11.5, ry: 7.5, rot: 16, fill: '#F4A9BC', op: 0.9 },
  { cx: 196, cy: 116, rx: 11.5, ry: 7.5, rot: 8, fill: '#F4A9BC', op: 0.9 },

  // --- 25 Soft Petal Pink Clusters (25%: #F9D0DC layered watercolor tones) ---
  { cx: 66, cy: 160, rx: 12, ry: 7.5, rot: -22, fill: '#F9D0DC', op: 0.95 },
  { cx: 88, cy: 144, rx: 12.5, ry: 8, rot: -18, fill: '#F9D0DC', op: 0.96 },
  { cx: 92, cy: 106, rx: 12.5, ry: 8, rot: -20, fill: '#F9D0DC', op: 0.95 },
  { cx: 116, cy: 122, rx: 12, ry: 7.8, rot: -14, fill: '#F9D0DC', op: 0.94 },
  { cx: 120, cy: 84, rx: 13, ry: 8.5, rot: -12, fill: '#F9D0DC', op: 0.96 },
  { cx: 142, cy: 88, rx: 12.5, ry: 8, rot: -8, fill: '#F9D0DC', op: 0.95 },
  { cx: 152, cy: 66, rx: 13, ry: 8.5, rot: -4, fill: '#F9D0DC', op: 0.96 },
  { cx: 174, cy: 66, rx: 13, ry: 8.5, rot: 2, fill: '#F9D0DC', op: 0.96 },
  { cx: 186, cy: 48, rx: 12.5, ry: 8, rot: 8, fill: '#F9D0DC', op: 0.95 },
  { cx: 204, cy: 74, rx: 13, ry: 8.5, rot: 12, fill: '#F9D0DC', op: 0.95 },
  { cx: 214, cy: 98, rx: 12, ry: 7.8, rot: 16, fill: '#F9D0DC', op: 0.94 },
  { cx: 232, cy: 72, rx: 12.5, ry: 8, rot: 18, fill: '#F9D0DC', op: 0.95 },
  { cx: 248, cy: 98, rx: 12.5, ry: 8, rot: 22, fill: '#F9D0DC', op: 0.96 },
  { cx: 268, cy: 112, rx: 12, ry: 7.8, rot: 24, fill: '#F9D0DC', op: 0.95 },
  { cx: 274, cy: 138, rx: 12.5, ry: 8, rot: 22, fill: '#F9D0DC', op: 0.95 },
  { cx: 288, cy: 162, rx: 12, ry: 7.5, rot: 26, fill: '#F9D0DC', op: 0.94 },
  { cx: 254, cy: 166, rx: 11.5, ry: 7.5, rot: 16, fill: '#F9D0DC', op: 0.93 },
  { cx: 108, cy: 156, rx: 11.5, ry: 7.5, rot: -16, fill: '#F9D0DC', op: 0.93 },
  { cx: 164, cy: 98, rx: 11.5, ry: 7.5, rot: 0, fill: '#F9D0DC', op: 0.92 },
  { cx: 192, cy: 82, rx: 12, ry: 7.8, rot: 8, fill: '#F9D0DC', op: 0.94 },
  { cx: 134, cy: 56, rx: 11.5, ry: 7.5, rot: -12, fill: '#F9D0DC', op: 0.94 },
  { cx: 212, cy: 54, rx: 11.5, ry: 7.5, rot: 14, fill: '#F9D0DC', op: 0.94 },
  { cx: 78, cy: 176, rx: 11, ry: 7, rot: -24, fill: '#F9D0DC', op: 0.93 },
  { cx: 298, cy: 144, rx: 11, ry: 7, rot: 28, fill: '#F9D0DC', op: 0.93 },
  { cx: 230, cy: 122, rx: 11, ry: 7, rot: 18, fill: '#F9D0DC', op: 0.92 },

  // --- 15 Warm Off-White Petals (15%: #FFF4F6 matte crisp petal highlights, zero glow) ---
  { cx: 74, cy: 148, rx: 10, ry: 6, rot: -20, fill: '#FFF4F6', op: 0.96 },
  { cx: 96, cy: 122, rx: 10.5, ry: 6.5, rot: -18, fill: '#FFF4F6', op: 0.96 },
  { cx: 114, cy: 94, rx: 10.5, ry: 6.5, rot: -14, fill: '#FFF4F6', op: 0.96 },
  { cx: 136, cy: 74, rx: 11, ry: 6.8, rot: -8, fill: '#FFF4F6', op: 0.97 },
  { cx: 162, cy: 60, rx: 11, ry: 6.8, rot: -2, fill: '#FFF4F6', op: 0.97 },
  { cx: 186, cy: 56, rx: 11, ry: 6.8, rot: 6, fill: '#FFF4F6', op: 0.97 },
  { cx: 214, cy: 66, rx: 10.5, ry: 6.5, rot: 14, fill: '#FFF4F6', op: 0.96 },
  { cx: 242, cy: 80, rx: 10.5, ry: 6.5, rot: 20, fill: '#FFF4F6', op: 0.96 },
  { cx: 266, cy: 104, rx: 10, ry: 6.2, rot: 24, fill: '#FFF4F6', op: 0.96 },
  { cx: 282, cy: 134, rx: 10, ry: 6.2, rot: 26, fill: '#FFF4F6', op: 0.95 },
  { cx: 294, cy: 162, rx: 9.5, ry: 5.8, rot: 22, fill: '#FFF4F6', op: 0.94 },
  { cx: 150, cy: 94, rx: 9.8, ry: 6, rot: -10, fill: '#FFF4F6', op: 0.95 },
  { cx: 198, cy: 88, rx: 9.8, ry: 6, rot: 12, fill: '#FFF4F6', op: 0.95 },
  { cx: 256, cy: 146, rx: 9.5, ry: 5.8, rot: 18, fill: '#FFF4F6', op: 0.94 },
  { cx: 92, cy: 164, rx: 9.5, ry: 5.8, rot: -22, fill: '#FFF4F6', op: 0.94 },
];

function getNextStageName(level) {
  if (level < 15) return 'Wildwood';
  if (level < 25) return 'Ancient Grove';
  return 'Evergreen';
}

export default function ForestWidget() {
  const { data, forestStats } = useBloom();
  const {
    totalXp,
    todayXp,
    level,
    xpIntoLevel,
    xpPerLevel,
    xpToNext,
    bestStreak,
    dayOffPasses,
  } = forestStats;

  const activeSeason = resolveSeason(data.profile?.seasonMode);
  const seasonMeta = SEASONS[activeSeason] || SEASONS.spring;
  const palette = SEASON_CANOPY_COLORS[activeSeason] || SEASON_CANOPY_COLORS.spring;

  const xpPercent = Math.round((xpIntoLevel / xpPerLevel) * 100);
  const nextStage = getNextStageName(level);

  return (
    <section
      aria-label="Forest growth widget"
      className="forest-card rounded-2xl border p-6 shadow-bloom flex flex-col justify-between gap-4 transition-colors duration-300"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-2xl sm:text-[26px] font-medium leading-tight">
              Forest
            </h2>
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
              style={{
                borderColor: `${palette.primary}55`,
                backgroundColor: `${palette.primary}20`,
              }}
            >
              {seasonMeta.label}
            </span>
          </div>
          <p className="text-xs sm:text-sm forest-card-muted mt-1">
            Level {level}, {xpToNext} XP until {nextStage}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            title="Longest active streak"
            className="forest-badge-streak inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold"
          >
            <Flame className="w-3.5 h-3.5 text-[#EA8C15]" />
            {bestStreak}
          </span>
          <span
            title="Saved Day-Off Streak Freezes"
            className="forest-badge-freeze inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold"
          >
            <Snowflake className="w-3.5 h-3.5 text-[#3898D4]" />
            {dayOffPasses}
          </span>
        </div>
      </div>

      {/* Center: Matte, Rounded Watercolor Cherry Blossom Tree SVG */}
      <div className="flex-1 flex items-center justify-center py-1 min-h-[265px]">
        <svg
          viewBox="0 0 360 320"
          className="w-full max-w-[380px] h-[270px] sm:h-[300px]"
          role="img"
          aria-label={`Rounded matte watercolor cherry blossom tree at level ${level} with ${totalXp} total XP`}
        >
          {/* Base Grass Hill */}
          <ellipse cx="180" cy="291" rx="126" ry="18" fill={palette.hillOuter} />
          <ellipse cx="180" cy="285" rx="92" ry="13" fill={palette.hillInner} />

          {/* Matte Warm Brown Trunk & Twisting Branches (#7A5B47, cubic/quadratic Bezier curves only) */}
          <g>
            {/* Gently curving tapered trunk from base up to main split */}
            <path
              d="M 164 285 C 169 258, 174 232, 173 204 C 172 188, 168 176, 165 166 L 187 166 C 185 178, 184 192, 186 210 C 188 238, 193 262, 200 285 Z"
              fill="#7A5B47"
            />

            {/* 6 Twisting Curved Primary Branches spreading sideways & upward into a rounded dome */}
            <g stroke="#7A5B47" strokeLinecap="round" fill="none">
              <path d="M 171 178 C 148 164, 118 158, 86 164" strokeWidth="8.5" />
              <path d="M 172 172 C 146 146, 126 122, 102 104" strokeWidth="7.5" />
              <path d="M 175 168 C 166 138, 152 108, 146 78" strokeWidth="6.8" />
              <path d="M 180 168 C 184 134, 196 106, 208 76" strokeWidth="6.8" />
              <path d="M 182 174 C 208 148, 234 126, 258 108" strokeWidth="7.5" />
              <path d="M 184 180 C 214 168, 246 160, 282 162" strokeWidth="8.2" />
            </g>

            {/* Curving Secondary Twigs reaching into outer crown while leaving center wood peek-throughs */}
            <g stroke="#7A5B47" strokeLinecap="round" fill="none">
              <path d="M 114 160 C 94 146, 80 136, 70 128" strokeWidth="3.6" />
              <path d="M 102 162 C 84 168, 70 174, 62 180" strokeWidth="3.2" />
              <path d="M 134 132 C 118 122, 104 118, 92 120" strokeWidth="3.4" />
              <path d="M 122 118 C 122 98, 126 84, 134 72" strokeWidth="3.2" />
              <path d="M 156 112 C 140 94, 136 80, 138 66" strokeWidth="3.2" />
              <path d="M 152 94 C 158 76, 164 64, 170 54" strokeWidth="2.9" />
              <path d="M 192 114 C 186 92, 186 74, 192 56" strokeWidth="3" />
              <path d="M 198 102 C 214 86, 224 76, 236 70" strokeWidth="3.1" />
              <path d="M 226 132 C 232 110, 240 94, 248 84" strokeWidth="3.2" />
              <path d="M 240 120 C 258 112, 272 110, 284 114" strokeWidth="3.2" />
              <path d="M 234 166 C 254 150, 270 142, 284 138" strokeWidth="3.5" />
              <path d="M 252 162 C 272 168, 288 172, 298 176" strokeWidth="3.2" />
              <path d="M 206 164 C 222 152, 236 144, 248 142" strokeWidth="3.1" />
            </g>
          </g>

          {/* 100 Matte Tilted Seasonal Watercolor Canopy Ellipses (no glow, no blur) */}
          <g>
            {WATERCOLOR_CANOPY.map((p, idx) => (
              <ellipse
                key={idx}
                cx={p.cx}
                cy={p.cy}
                rx={p.rx}
                ry={p.ry}
                transform={`rotate(${p.rot} ${p.cx} ${p.cy})`}
                fill={mapCanopyColor(p.fill, palette)}
                opacity={p.op}
              />
            ))}
          </g>

          {/* Scattered seasonal petals/leaves/snow resting on grass & drifting lightly */}
          <g opacity="0.92">
            <ellipse cx="128" cy="283" rx="3.4" ry="1.8" transform="rotate(-14 128 283)" fill={palette.primary} />
            <ellipse cx="234" cy="285" rx="3.2" ry="1.7" transform="rotate(18 234 285)" fill={palette.secondary} />
            <ellipse cx="208" cy="279" rx="2.8" ry="1.5" transform="rotate(-20 208 279)" fill={palette.highlight} />
          </g>

          <g>
            <ellipse
              cx="118"
              cy="192"
              rx="3.3"
              ry="1.8"
              fill={palette.primary}
              className="animate-petal-float"
            />
            <ellipse
              cx="236"
              cy="188"
              rx="3"
              ry="1.7"
              fill={palette.secondary}
              className="animate-petal-float"
              style={{ animationDelay: '1.6s' }}
            />
          </g>
        </svg>
      </div>

      {/* Footer Row: Full-width Progress Bar + XP Stats */}
      <div className="space-y-2 pt-1">
        <div className="forest-progress-track h-2 w-full rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${xpPercent}%`,
              background: `linear-gradient(90deg, ${palette.barFrom} 0%, ${palette.barTo} 100%)`,
            }}
          />
        </div>
        <div className="flex items-center justify-between text-xs font-medium forest-card-muted">
          <span className="tabular-nums">
            {xpIntoLevel} of {xpPerLevel} XP
          </span>
          <span className="font-semibold text-[#4C8C5D] tabular-nums">
            {todayXp} earned today
          </span>
        </div>
      </div>
    </section>
  );
}
