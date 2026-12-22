import { Flame, Snowflake } from 'lucide-react';
import { resolveSeason, SEASONS, useBloom } from '../../context/BloomContext';

const SEASON_PALETTES = {
  spring: {
    hillShadow: '#95C69C',
    hillTop: '#69AD71',
    castShadow: 'rgba(26, 62, 34, 0.22)',
    barkDark: '#473024',
    barkMid: '#6E4E3D',
    barkLight: '#8E6954',
    barkGrain: '#362319',
    underCanopy: '#C76D85',
    leafDark: '#3F7D50',
    leafLight: '#69A878',
    midToneA: '#EC97AE',
    midToneB: '#F5B5C7',
    lightTone: '#FCE2EA',
    highlight: '#FFF6F8',
    blossomPetal: '#FAD4DF',
    blossomCore: '#D97B93',
    stamen: '#F6D167',
    barFrom: '#C96B84',
    barTo: '#EE9BB1',
    badgeColor: '#F4A9BC',
  },
  monsoon: {
    hillShadow: '#7AB48C',
    hillTop: '#478E5F',
    castShadow: 'rgba(15, 48, 28, 0.26)',
    barkDark: '#3B281E',
    barkMid: '#5D4233',
    barkLight: '#7D5C49',
    barkGrain: '#2B1C14',
    underCanopy: '#22593A',
    leafDark: '#2E764D',
    leafLight: '#50A070',
    midToneA: '#439666',
    midToneB: '#6BB88A',
    lightTone: '#9BD5B1',
    highlight: '#DCF4E5',
    blossomPetal: '#F2FAF5',
    blossomCore: '#65AD82',
    stamen: '#F4D87A',
    barFrom: '#2F7D53',
    barTo: '#5BAE7D',
    badgeColor: '#5BAE7D',
  },
  autumn: {
    hillShadow: '#C2AD80',
    hillTop: '#967C49',
    castShadow: 'rgba(54, 38, 14, 0.24)',
    barkDark: '#432D21',
    barkMid: '#684938',
    barkLight: '#87624D',
    barkGrain: '#322017',
    underCanopy: '#8F3C22',
    leafDark: '#A64A2B',
    leafLight: '#C96E38',
    midToneA: '#DC723F',
    midToneB: '#EA9D4B',
    lightTone: '#F4C668',
    highlight: '#FBE29D',
    blossomPetal: '#F2A252',
    blossomCore: '#A94426',
    stamen: '#FDE7A2',
    barFrom: '#B85A34',
    barTo: '#E89D45',
    badgeColor: '#E89D45',
  },
  winter: {
    hillShadow: '#BACFD9',
    hillTop: '#8FAAB8',
    castShadow: 'rgba(28, 46, 62, 0.20)',
    barkDark: '#3E3331',
    barkMid: '#5E4F4C',
    barkLight: '#7D6C68',
    barkGrain: '#2D2422',
    underCanopy: '#5A798A',
    leafDark: '#4D7075',
    leafLight: '#769B9E',
    midToneA: '#92B4C2',
    midToneB: '#BBD4DF',
    lightTone: '#E3EFF5',
    highlight: '#FAFDFE',
    blossomPetal: '#F5FAFD',
    blossomCore: '#88A6B8',
    stamen: '#F6DF98',
    barFrom: '#58828E',
    barTo: '#8CB6C7',
    badgeColor: '#97B8C4',
  },
};

// Layer A: Deep inner canopy clusters for 3D shadowed crown volume
const UNDER_CANOPY = [
  { cx: 108, cy: 146, rx: 32, ry: 22, rot: -12 },
  { cx: 146, cy: 112, rx: 36, ry: 24, rot: -8 },
  { cx: 196, cy: 96, rx: 38, ry: 25, rot: 4 },
  { cx: 244, cy: 114, rx: 35, ry: 23, rot: 12 },
  { cx: 274, cy: 148, rx: 32, ry: 22, rot: 16 },
  { cx: 170, cy: 138, rx: 30, ry: 20, rot: -4 },
  { cx: 226, cy: 142, rx: 30, ry: 20, rot: 8 },
];

// Layer B: Varied organic leaf & blossom puffs clustered naturally along branch tips
const FOLIAGE_PUFFS = [
  // Deep foliage & leaf accents peeking naturally near forks and outer crown
  { cx: 74, cy: 158, rx: 10, ry: 6, rot: -28, tone: 'leafDark' },
  { cx: 92, cy: 118, rx: 11, ry: 6.5, rot: -22, tone: 'leafLight' },
  { cx: 126, cy: 84, rx: 11, ry: 6.5, rot: -14, tone: 'leafDark' },
  { cx: 176, cy: 66, rx: 12, ry: 7, rot: 4, tone: 'leafLight' },
  { cx: 232, cy: 76, rx: 11, ry: 6.5, rot: 18, tone: 'leafDark' },
  { cx: 274, cy: 106, rx: 11, ry: 6.5, rot: 24, tone: 'leafLight' },
  { cx: 302, cy: 146, rx: 10, ry: 6, rot: 28, tone: 'leafDark' },
  { cx: 132, cy: 148, rx: 10, ry: 6, rot: -16, tone: 'leafLight' },
  { cx: 248, cy: 152, rx: 10, ry: 6, rot: 16, tone: 'leafLight' },
  { cx: 194, cy: 122, rx: 9.5, ry: 5.5, rot: 8, tone: 'leafDark' },

  // Rich Mid-Tone Blossom Masses
  { cx: 66, cy: 146, rx: 13, ry: 8.5, rot: -22, tone: 'midToneA' },
  { cx: 82, cy: 134, rx: 14, ry: 9, rot: -18, tone: 'midToneB' },
  { cx: 80, cy: 168, rx: 12, ry: 8, rot: -26, tone: 'midToneA' },
  { cx: 102, cy: 154, rx: 13, ry: 8.5, rot: -14, tone: 'midToneB' },
  { cx: 102, cy: 114, rx: 15, ry: 9.5, rot: -18, tone: 'midToneA' },
  { cx: 114, cy: 92, rx: 14, ry: 9, rot: -14, tone: 'midToneB' },
  { cx: 124, cy: 128, rx: 14, ry: 9, rot: -12, tone: 'midToneA' },
  { cx: 138, cy: 76, rx: 15, ry: 9.5, rot: -8, tone: 'midToneA' },
  { cx: 150, cy: 102, rx: 15, ry: 9.5, rot: -6, tone: 'midToneB' },
  { cx: 162, cy: 62, rx: 15, ry: 9.5, rot: -2, tone: 'midToneA' },
  { cx: 174, cy: 86, rx: 15, ry: 9.5, rot: 4, tone: 'midToneB' },
  { cx: 186, cy: 52, rx: 14, ry: 9, rot: 6, tone: 'midToneA' },
  { cx: 204, cy: 66, rx: 15, ry: 9.5, rot: 10, tone: 'midToneB' },
  { cx: 214, cy: 96, rx: 14, ry: 9, rot: 14, tone: 'midToneA' },
  { cx: 230, cy: 64, rx: 14, ry: 9, rot: 16, tone: 'midToneA' },
  { cx: 244, cy: 88, rx: 15, ry: 9.5, rot: 20, tone: 'midToneB' },
  { cx: 256, cy: 114, rx: 14, ry: 9, rot: 22, tone: 'midToneA' },
  { cx: 268, cy: 94, rx: 13.5, ry: 8.5, rot: 24, tone: 'midToneB' },
  { cx: 282, cy: 124, rx: 14.5, ry: 9, rot: 26, tone: 'midToneA' },
  { cx: 294, cy: 152, rx: 13.5, ry: 8.5, rot: 24, tone: 'midToneB' },
  { cx: 274, cy: 168, rx: 12.5, ry: 8, rot: 18, tone: 'midToneA' },
  { cx: 308, cy: 164, rx: 11.5, ry: 7.5, rot: 30, tone: 'midToneA' },
  { cx: 236, cy: 136, rx: 12.5, ry: 8, rot: 14, tone: 'midToneB' },
  { cx: 146, cy: 136, rx: 12, ry: 8, rot: -12, tone: 'midToneB' },
  { cx: 186, cy: 114, rx: 12.5, ry: 8, rot: 4, tone: 'midToneA' },

  // Sunlit Upper & Outer Blossom Puffs
  { cx: 74, cy: 142, rx: 10.5, ry: 6.8, rot: -20, tone: 'lightTone' },
  { cx: 98, cy: 108, rx: 11.5, ry: 7.2, rot: -16, tone: 'lightTone' },
  { cx: 120, cy: 84, rx: 11.5, ry: 7.2, rot: -12, tone: 'highlight' },
  { cx: 146, cy: 66, rx: 12, ry: 7.5, rot: -6, tone: 'lightTone' },
  { cx: 168, cy: 52, rx: 12, ry: 7.5, rot: 2, tone: 'highlight' },
  { cx: 194, cy: 48, rx: 12, ry: 7.5, rot: 8, tone: 'lightTone' },
  { cx: 218, cy: 60, rx: 11.5, ry: 7.2, rot: 14, tone: 'highlight' },
  { cx: 242, cy: 76, rx: 11.5, ry: 7.2, rot: 18, tone: 'lightTone' },
  { cx: 266, cy: 98, rx: 11, ry: 7, rot: 22, tone: 'highlight' },
  { cx: 286, cy: 130, rx: 10.5, ry: 6.8, rot: 26, tone: 'lightTone' },
  { cx: 298, cy: 158, rx: 9.5, ry: 6, rot: 24, tone: 'highlight' },
  { cx: 112, cy: 138, rx: 10, ry: 6.2, rot: -14, tone: 'lightTone' },
  { cx: 162, cy: 92, rx: 10.5, ry: 6.5, rot: -4, tone: 'highlight' },
  { cx: 204, cy: 84, rx: 10.5, ry: 6.5, rot: 8, tone: 'lightTone' },
  { cx: 248, cy: 122, rx: 10, ry: 6.2, rot: 18, tone: 'highlight' },
];

// Layer C: Individual crisp 5-petal sakura blossoms perched on sunlit boughs
const HERO_BLOSSOMS = [
  { x: 78, y: 140, s: 0.92 },
  { x: 96, y: 110, s: 1.0 },
  { x: 116, y: 86, s: 1.05 },
  { x: 142, y: 66, s: 1.08 },
  { x: 166, y: 52, s: 1.12 },
  { x: 194, y: 48, s: 1.1 },
  { x: 220, y: 62, s: 1.06 },
  { x: 246, y: 78, s: 1.02 },
  { x: 270, y: 102, s: 0.96 },
  { x: 288, y: 132, s: 0.94 },
  { x: 300, y: 158, s: 0.88 },
  { x: 128, y: 118, s: 0.94 },
  { x: 158, y: 90, s: 1.02 },
  { x: 202, y: 84, s: 1.0 },
  { x: 238, y: 108, s: 0.95 },
  { x: 90, y: 162, s: 0.88 },
  { x: 266, y: 156, s: 0.9 },
  { x: 182, y: 112, s: 0.92 },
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
  const palette = SEASON_PALETTES[activeSeason] || SEASON_PALETTES.spring;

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
                borderColor: `${palette.badgeColor}55`,
                backgroundColor: `${palette.badgeColor}20`,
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

      {/* Center: Sculptural, Painterly Realistic Sakura / Seasonal Tree SVG */}
      <div className="flex-1 flex items-center justify-center py-1 min-h-[268px]">
        <svg
          viewBox="0 0 380 330"
          className="w-full max-w-[390px] h-[275px] sm:h-[305px]"
          role="img"
          aria-label={`Realistic ${seasonMeta.label} tree at level ${level} with ${totalXp} total XP`}
        >
          <defs>
            <linearGradient id="sakuraBarkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.barkLight} />
              <stop offset="48%" stopColor={palette.barkMid} />
              <stop offset="100%" stopColor={palette.barkDark} />
            </linearGradient>
          </defs>

          {/* Layered Grassy Hill & Dappled Canopy Ground Shadow */}
          <ellipse cx="190" cy="297" rx="134" ry="20" fill={palette.hillShadow} />
          <ellipse cx="190" cy="290" rx="98" ry="14" fill={palette.hillTop} />
          <ellipse cx="190" cy="288" rx="68" ry="8.5" fill={palette.castShadow} />

          {/* Tiny grass blades around the base roots */}
          <g stroke={palette.leafDark} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.78">
            <path d="M 142 290 Q 139 283 135 280" />
            <path d="M 145 291 Q 147 284 149 281" />
            <path d="M 232 291 Q 235 284 238 281" />
            <path d="M 236 291 Q 233 285 231 282" />
          </g>

          {/* Deep Back Under-Canopy Shadow Layer */}
          <g opacity="0.46">
            {UNDER_CANOPY.map((u, idx) => (
              <ellipse
                key={`under_${idx}`}
                cx={u.cx}
                cy={u.cy}
                rx={u.rx}
                ry={u.ry}
                transform={`rotate(${u.rot} ${u.cx} ${u.cy})`}
                fill={palette.underCanopy}
              />
            ))}
          </g>

          {/* Sculptural Gnarled Trunk, Gripping Roots & Natural Organic Branches */}
          <g>
            {/* Main curved trunk flaring cleanly into surface roots */}
            <path
              d="M 148 292 C 166 286, 174 268, 176 244 C 178 214, 174 188, 168 168 L 194 166 C 192 188, 193 216, 198 244 C 204 268, 214 285, 232 292 C 216 290, 206 286, 198 284 C 191 290, 185 291, 178 284 C 168 286, 158 290, 148 292 Z"
              fill="url(#sakuraBarkGrad)"
            />

            {/* Root & bark grain contour lines for woody texture */}
            <g stroke={palette.barkGrain} strokeLinecap="round" fill="none" opacity="0.58">
              <path d="M 181 278 C 181 248, 182 216, 178 182" strokeWidth="1.4" />
              <path d="M 189 272 C 187 240, 188 210, 188 176" strokeWidth="1.2" />
              <path d="M 164 285 C 173 276, 177 262, 178 246" strokeWidth="1.1" />
              <path d="M 216 285 C 205 276, 199 262, 196 244" strokeWidth="1.1" />
            </g>

            {/* Primary Twisting Boughs (dark underside + sunlit upper bark edge) */}
            <g fill="none" strokeLinecap="round">
              <path d="M 173 176 C 145 162, 114 156, 78 158" stroke={palette.barkDark} strokeWidth="9" />
              <path d="M 173 174 C 145 160, 114 154, 78 156" stroke={palette.barkLight} strokeWidth="2.8" opacity="0.7" />

              <path d="M 175 168 C 146 142, 124 116, 98 98" stroke={palette.barkDark} strokeWidth="7.8" />
              <path d="M 175 166 C 146 140, 124 114, 98 96" stroke={palette.barkLight} strokeWidth="2.4" opacity="0.7" />

              <path d="M 178 164 C 166 132, 152 100, 144 70" stroke={palette.barkDark} strokeWidth="7" />
              <path d="M 178 162 C 166 130, 152 98, 144 68" stroke={palette.barkLight} strokeWidth="2.2" opacity="0.7" />

              <path d="M 185 164 C 190 128, 202 96, 214 66" stroke={palette.barkDark} strokeWidth="7" />
              <path d="M 185 162 C 190 126, 202 94, 214 64" stroke={palette.barkLight} strokeWidth="2.2" opacity="0.7" />

              <path d="M 188 170 C 216 144, 244 120, 270 100" stroke={palette.barkDark} strokeWidth="7.8" />
              <path d="M 188 168 C 216 142, 244 118, 270 98" stroke={palette.barkLight} strokeWidth="2.4" opacity="0.7" />

              <path d="M 190 176 C 222 164, 256 158, 294 160" stroke={palette.barkDark} strokeWidth="8.6" />
              <path d="M 190 174 C 222 162, 256 156, 294 158" stroke={palette.barkLight} strokeWidth="2.6" opacity="0.7" />
            </g>

            {/* Tapering Fine Secondary Twigs Reaching Into the Canopy */}
            <g stroke={palette.barkMid} strokeLinecap="round" fill="none">
              <path d="M 114 158 C 96 144, 82 134, 70 124" strokeWidth="3.4" />
              <path d="M 98 158 C 82 164, 70 170, 62 174" strokeWidth="2.8" />
              <path d="M 136 128 C 118 118, 104 114, 92 114" strokeWidth="3.2" />
              <path d="M 122 112 C 122 94, 126 80, 134 68" strokeWidth="3" />
              <path d="M 158 106 C 142 88, 138 74, 140 60" strokeWidth="2.8" />
              <path d="M 156 88 C 162 72, 168 60, 174 50" strokeWidth="2.6" />
              <path d="M 196 108 C 190 86, 190 68, 196 50" strokeWidth="2.8" />
              <path d="M 204 96 C 220 80, 232 70, 244 64" strokeWidth="2.9" />
              <path d="M 234 126 C 240 104, 248 88, 258 78" strokeWidth="3" />
              <path d="M 248 114 C 266 106, 280 104, 292 108" strokeWidth="3" />
              <path d="M 244 162 C 264 146, 280 138, 296 134" strokeWidth="3.2" />
              <path d="M 262 160 C 282 166, 298 170, 308 174" strokeWidth="2.8" />
              <path d="M 214 158 C 230 146, 244 138, 256 136" strokeWidth="2.8" />
            </g>
          </g>

          {/* Layered Botanical Canopy Puffs */}
          <g>
            {FOLIAGE_PUFFS.map((puff, idx) => (
              <ellipse
                key={`puff_${idx}`}
                cx={puff.cx}
                cy={puff.cy}
                rx={puff.rx}
                ry={puff.ry}
                transform={`rotate(${puff.rot} ${puff.cx} ${puff.cy})`}
                fill={palette[puff.tone]}
                opacity={puff.tone === 'highlight' ? 0.96 : 0.92}
              />
            ))}
          </g>

          {/* Delicate 5-Petal Sakura Blossoms (or Maple/Frost Accents) */}
          <g>
            {HERO_BLOSSOMS.map((fl, idx) => (
              <g key={`blossom_${idx}`} transform={`translate(${fl.x}, ${fl.y}) scale(${fl.s})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <path
                    key={deg}
                    d="M 0 0 C -2.8 -3.5, -3.2 -8.2, -1 -9.5 L 0 -8 L 1 -9.5 C 3.2 -8.2, 2.8 -3.5, 0 0 Z"
                    fill={palette.blossomPetal}
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="2.2" fill={palette.blossomCore} />
                <circle cx="-0.7" cy="-0.6" r="0.6" fill={palette.stamen} />
                <circle cx="0.8" cy="-0.4" r="0.6" fill={palette.stamen} />
                <circle cx="0" cy="0.8" r="0.6" fill={palette.stamen} />
              </g>
            ))}
          </g>

          {/* Fallen Petals Resting on Grass & Drifting in Breeze */}
          <g opacity="0.92">
            <ellipse cx="122" cy="291" rx="3.4" ry="1.8" transform="rotate(-14 122 291)" fill={palette.midToneA} />
            <ellipse cx="246" cy="292" rx="3.2" ry="1.7" transform="rotate(18 246 292)" fill={palette.lightTone} />
            <ellipse cx="216" cy="285" rx="2.8" ry="1.5" transform="rotate(-20 216 285)" fill={palette.highlight} />
          </g>

          <g>
            <path
              d="M 118 192 C 115 189, 117 185, 121 186 C 123 189, 121 193, 118 192 Z"
              fill={palette.blossomPetal}
              className="animate-petal-float"
            />
            <path
              d="M 244 186 C 241 183, 243 179, 247 180 C 249 183, 247 187, 244 186 Z"
              fill={palette.lightTone}
              className="animate-petal-float"
              style={{ animationDelay: '1.7s' }}
            />
            <path
              d="M 176 206 C 173 203, 175 199, 179 200 C 181 203, 179 207, 176 206 Z"
              fill={palette.midToneB}
              className="animate-petal-float"
              style={{ animationDelay: '2.9s' }}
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
          <span className="font-semibold tabular-nums" style={{ color: palette.leafDark }}>
            {todayXp} earned today
          </span>
        </div>
      </div>
    </section>
  );
}
