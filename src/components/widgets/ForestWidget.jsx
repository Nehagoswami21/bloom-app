import { useMemo, useState } from 'react';
import { Flame, Snowflake } from 'lucide-react';
import { getTodayKey, resolveSeason, SEASONS, useBloom } from '../../context/BloomContext';
import { buildDailyActivityMap, getWindowConsistency } from '../../utils/consistencyStats';

const SEASON_ORDER = ['spring', 'monsoon', 'autumn', 'winter'];

const SEASON_CONFIG = {
  spring: {
    skyGlow: 'rgba(250, 212, 224, 0.24)',
    hillBack: '#A7D6AE',
    hillFront: '#6BB075',
    castShadow: 'rgba(26, 62, 34, 0.20)',
    barkDark: '#3E281E',
    barkMid: '#634334',
    barkLight: '#88624F',
    barkCrease: '#2E1C14',
    mossTint: '#598D61',
    barFrom: '#C96B84',
    barTo: '#F09EB4',
    accentText: '#C96B84',
    badgeBg: 'rgba(244, 169, 188, 0.18)',
    badgeBorder: 'rgba(244, 169, 188, 0.45)',
  },
  monsoon: {
    skyGlow: 'rgba(130, 206, 175, 0.22)',
    hillBack: '#7EB991',
    hillFront: '#468E5F',
    castShadow: 'rgba(14, 46, 26, 0.26)',
    barkDark: '#332219',
    barkMid: '#52382A',
    barkLight: '#71513F',
    barkCrease: '#231610',
    mossTint: '#3B7F53',
    barFrom: '#2F7D53',
    barTo: '#5BAE7D',
    accentText: '#4F9E6F',
    badgeBg: 'rgba(91, 174, 125, 0.18)',
    badgeBorder: 'rgba(91, 174, 125, 0.45)',
  },
  autumn: {
    skyGlow: 'rgba(246, 198, 122, 0.24)',
    hillBack: '#C9B382',
    hillFront: '#9B7F48',
    castShadow: 'rgba(54, 38, 12, 0.24)',
    barkDark: '#3A261B',
    barkMid: '#5D3E2E',
    barkLight: '#7D5742',
    barkCrease: '#2B1B12',
    mossTint: '#7A6838',
    barFrom: '#B85A34',
    barTo: '#E89D45',
    accentText: '#D97A3E',
    badgeBg: 'rgba(232, 157, 69, 0.18)',
    badgeBorder: 'rgba(232, 157, 69, 0.45)',
  },
  winter: {
    skyGlow: 'rgba(186, 218, 238, 0.26)',
    hillBack: '#C4D7E2',
    hillFront: '#E7F1F7',
    castShadow: 'rgba(65, 92, 114, 0.18)',
    barkDark: '#332D2F',
    barkMid: '#504749',
    barkLight: '#6E6466',
    barkCrease: '#241F21',
    mossTint: '#8EA8B8',
    barFrom: '#58828E',
    barTo: '#94BAC9',
    accentText: '#6F9CB0',
    badgeBg: 'rgba(151, 184, 196, 0.20)',
    badgeBorder: 'rgba(151, 184, 196, 0.48)',
  },
};

// Organic twig anchor coordinates (used progressively by stages 1..4)
const CANOPY_ANCHORS = [
  // Stage 1: Inner crown & early tips (always wakes first)
  { x: 162, y: 122, r: 22, s: 0.9, stage: 1 },
  { x: 214, y: 108, r: 23, s: 0.95, stage: 1 },
  { x: 130, y: 146, r: 20, s: 0.85, stage: 1 },
  { x: 248, y: 134, r: 21, s: 0.9, stage: 1 },

  // Stage 2: Young shoots expanding outward
  { x: 146, y: 88, r: 24, s: 1.0, stage: 2 },
  { x: 196, y: 74, r: 25, s: 1.05, stage: 2 },
  { x: 102, y: 118, r: 22, s: 0.92, stage: 2 },
  { x: 274, y: 110, r: 23, s: 0.95, stage: 2 },
  { x: 96, y: 164, r: 20, s: 0.88, stage: 2 },
  { x: 286, y: 158, r: 20, s: 0.88, stage: 2 },

  // Stage 3: Full asymmetric crown silhouette
  { x: 170, y: 58, r: 26, s: 1.08, stage: 3 },
  { x: 224, y: 66, r: 25, s: 1.05, stage: 3 },
  { x: 120, y: 92, r: 23, s: 0.98, stage: 3 },
  { x: 256, y: 86, r: 24, s: 1.0, stage: 3 },
  { x: 74, y: 142, r: 22, s: 0.92, stage: 3 },
  { x: 306, y: 138, r: 22, s: 0.92, stage: 3 },
  { x: 186, y: 138, r: 21, s: 0.9, stage: 3 },

  // Stage 4: Lush outer billowing tips & weeping boughs
  { x: 60, y: 164, r: 19, s: 0.86, stage: 4 },
  { x: 86, y: 186, r: 18, s: 0.84, stage: 4 },
  { x: 318, y: 168, r: 19, s: 0.86, stage: 4 },
  { x: 294, y: 184, r: 18, s: 0.82, stage: 4 },
  { x: 142, y: 56, r: 22, s: 1.0, stage: 4 },
  { x: 204, y: 48, r: 23, s: 1.04, stage: 4 },
  { x: 246, y: 64, r: 21, s: 0.96, stage: 4 },
  { x: 326, y: 152, r: 17, s: 0.8, stage: 4 },
];

function SakuraBlossomCluster({ x, y, s = 1, stage = 4, idx }) {
  const isFull = stage >= 3 || idx % 2 === 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {/* Sculpted ruffled blossom cloud mass (deep rose under -> blush -> pale cream top) */}
      <path
        d={`M -16 6 C -21 1, -20 -9, -12 -13 C -9 -19, 1 -20, 7 -15 C 15 -16, 22 -8, 19 0 C 21 7, 13 13, 5 11 C -2 15, -13 12, -16 6 Z`}
        fill="#D87E97"
        opacity="0.72"
      />
      <path
        d={`M -14 4 C -18 -1, -17 -9, -10 -12 C -6 -17, 2 -17, 7 -12 C 14 -13, 19 -6, 16 0 C 17 6, 10 10, 4 8 C -2 11, -11 9, -14 4 Z`}
        fill={idx % 2 === 0 ? '#F2A3B8' : '#F6B8C9'}
        opacity="0.94"
      />
      <path
        d={`M -10 -1 C -12 -6, -8 -12, -2 -12 C 2 -14, 9 -11, 11 -6 C 14 -3, 10 3, 5 2 C 0 5, -8 4, -10 -1 Z`}
        fill="#FCE0E8"
        opacity="0.9"
      />

      {/* Young copper-sage cherry leaves tucked behind buds */}
      {idx % 3 === 0 && (
        <path
          d="M -14 5 C -22 3, -27 -2, -28 -7 C -21 -6, -16 -1, -14 5 Z"
          fill="#5D9465"
          opacity="0.9"
        />
      )}

      {/* Detailed 5-petal notched Sakura blossoms */}
      {isFull && (
        <>
          <g transform="translate(-4, -3)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 0 C -2.6 -3.2, -2.8 -7.8, -0.9 -9 L 0 -7.6 L 0.9 -9 C 2.8 -7.8, 2.6 -3.2, 0 0 Z"
                fill="#FFF4F7"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.1" fill="#C96580" />
            <circle cx="-0.7" cy="-0.6" r="0.6" fill="#F8D264" />
            <circle cx="0.8" cy="-0.3" r="0.6" fill="#F8D264" />
            <circle cx="0" cy="0.8" r="0.6" fill="#F8D264" />
          </g>
          <g transform="translate(8, 2) scale(0.76) rotate(18)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 0 C -2.6 -3.2, -2.8 -7.8, -0.9 -9 L 0 -7.6 L 0.9 -9 C 2.8 -7.8, 2.6 -3.2, 0 0 Z"
                fill="#FAD2DF"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="1.9" fill="#D5738E" />
          </g>
        </>
      )}
    </g>
  );
}

function MonsoonLeafSpray({ x, y, s = 1, idx }) {
  const leafAngles = [-55, -24, 6, 36, 66];
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {/* Dark lush rainforest depth silhouette */}
      <ellipse cx="0" cy="3" rx="17" ry="11" fill="#1C4E30" opacity="0.58" />
      {/* Layered pointed botanical leaves with crisp midribs */}
      {leafAngles.map((deg, li) => (
        <g key={deg} transform={`rotate(${deg + (idx % 2 === 0 ? 6 : -6)})`}>
          <path
            d="M 0 4 C -5.5 -2, -5.5 -12, 0 -19 C 5.5 -12, 5.5 -2, 0 4 Z"
            fill={li % 2 === 0 ? '#2E764B' : '#4EA36E'}
          />
          <path d="M 0 2 L 0 -15" stroke="#8AD2A2" strokeWidth="0.65" opacity="0.7" />
        </g>
      ))}
      {/* Front sunlit fresh jade leaf */}
      <g transform="rotate(-8) translate(2, -3)">
        <path
          d="M 0 3 C -4.5 -2, -4.5 -10, 0 -15 C 4.5 -10, 4.5 -2, 0 3 Z"
          fill="#6FC28B"
        />
      </g>
      {/* Tiny white monsoon jasmine bloom + glistening dewdrop */}
      {idx % 3 === 0 && (
        <g transform="translate(5, -4)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-3.2"
              rx="1.5"
              ry="2.8"
              fill="#F2FAF5"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="1.4" fill="#F4D772" />
        </g>
      )}
      {idx % 4 === 1 && (
        <path
          d="M -6 11 C -7.5 14, -7.5 16.5, -6 17.2 C -4.5 16.5, -4.5 14, -6 11 Z"
          fill="#CFEFE4"
          opacity="0.88"
        />
      )}
    </g>
  );
}

function AutumnMapleCluster({ x, y, s = 1, idx }) {
  const maples = [
    { dx: -5, dy: 2, rot: -22, sc: 0.92, fill: '#B6432B' },
    { dx: 6, dy: -2, rot: 24, sc: 0.9, fill: '#DF743C' },
    { dx: 0, dy: -5, rot: idx % 2 === 0 ? -8 : 12, sc: 1.0, fill: '#EC9E46' },
    { dx: 2, dy: 4, rot: 40, sc: 0.78, fill: '#F4C762' },
  ];
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <ellipse cx="0" cy="3" rx="16" ry="10" fill="#7D321B" opacity="0.45" />
      {maples.map((m, mi) => (
        <g key={mi} transform={`translate(${m.dx}, ${m.dy}) rotate(${m.rot}) scale(${m.sc})`}>
          {/* True 5-lobed pointed Maple leaf path */}
          <path
            d="M 0 6 L -1.2 1 L -8 2 L -6 -1.5 L -12 -5 L -6.5 -6.5 L -8 -12 L -3 -9.5 L 0 -16 L 3 -9.5 L 8 -12 L 6.5 -6.5 L 12 -5 L 6 -1.5 L 8 2 L 1.2 1 Z"
            fill={m.fill}
          />
          <path d="M 0 5 L 0 -11" stroke="rgba(255,244,210,0.35)" strokeWidth="0.7" />
        </g>
      ))}
    </g>
  );
}

function WinterFrostCluster({ x, y, s = 1, stage, idx }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {/* Soft snow pillow sitting cleanly along twig tips */}
      <path
        d="M -13 2 C -14 -4, -7 -8, 0 -7 C 7 -9, 14 -4, 13 2 C 8 4, -8 4, -13 2 Z"
        fill="#DCEAF2"
        opacity="0.92"
      />
      <path
        d="M -10 -1 C -9 -5, -3 -7, 2 -6 C 7 -7, 11 -3, 10 0 C 5 1, -5 1, -10 -1 Z"
        fill="#F8FCFF"
      />
      {/* Brave winter plum blossoms & crimson berries in stages 2+ */}
      {stage >= 2 && idx % 2 === 0 && (
        <g transform="translate(-3, -4) scale(0.82)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M 0 0 C -2.4 -3, -2.4 -7.2, 0 -8.5 C 2.4 -7.2, 2.4 -3, 0 0 Z"
              fill={idx % 4 === 0 ? '#E87E95' : '#FDF2F6'}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="1.8" fill="#F5D376" />
        </g>
      )}
      {stage >= 3 && idx % 3 === 1 && (
        <g fill="#D1495B">
          <circle cx="6" cy="2" r="2.2" />
          <circle cx="9.5" cy="4" r="1.8" />
        </g>
      )}
    </g>
  );
}

function getNextStageName(level) {
  if (level < 15) return 'Wildwood';
  if (level < 25) return 'Ancient Grove';
  return 'Evergreen';
}

export default function ForestWidget() {
  const { data, forestStats, updateProfile } = useBloom();
  const [period, setPeriod] = useState('monthly'); // 'weekly' | 'monthly'

  const today = getTodayKey();
  const activeSeason = resolveSeason(data.profile?.seasonMode);
  const seasonMeta = SEASONS[activeSeason] || SEASONS.spring;
  const cfg = SEASON_CONFIG[activeSeason] || SEASON_CONFIG.spring;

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

  const consistency = useMemo(() => {
    const map = buildDailyActivityMap(data);
    return getWindowConsistency(data, map, today, period === 'weekly' ? 7 : 30);
  }, [data, today, period]);

  const cycleSeasonQuick = () => {
    const idx = SEASON_ORDER.indexOf(activeSeason);
    const next = SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
    updateProfile({ seasonMode: next });
  };

  const visibleAnchors = CANOPY_ANCHORS.filter((a) => a.stage <= consistency.stage);
  const dormantBuds = CANOPY_ANCHORS.slice(0, 10);

  return (
    <section
      aria-label="Forest growth widget"
      className="forest-card rounded-2xl border p-5 sm:p-6 shadow-bloom flex flex-col justify-between gap-3.5 transition-colors duration-300"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-2xl sm:text-[26px] font-medium leading-tight">
              Forest
            </h2>
            <button
              type="button"
              onClick={cycleSeasonQuick}
              title="Tap to switch season"
              className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer transition-transform active:scale-95"
              style={{
                borderColor: cfg.badgeBorder,
                backgroundColor: cfg.badgeBg,
              }}
            >
              {seasonMeta.label}
            </button>
          </div>
          <p className="text-xs sm:text-sm forest-card-muted mt-1">
            Level {level}, {xpToNext} XP until {getNextStageName(level)} ·{' '}
            <strong className="font-semibold" style={{ color: cfg.accentText }}>
              {consistency.stageLabel}
            </strong>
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

      {/* Weekly vs Monthly Consistency Blooming Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 border forest-progress-track">
        <div className="inline-flex items-center rounded-lg p-0.5 bg-black/10">
          {['weekly', 'monthly'].map((mode) => {
            const active = period === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setPeriod(mode)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize transition-all cursor-pointer ${
                  active ? 'bg-white text-[#1E2428] shadow-xs' : 'opacity-75 hover:opacity-100'
                }`}
              >
                {mode}
              </button>
            );
          })}
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold tabular-nums">
            {consistency.pct}% ({consistency.activeDays}/{consistency.windowDays} days)
          </span>
          <p className="text-[10px] forest-card-muted leading-tight">{consistency.nextHint}</p>
        </div>
      </div>

      {/* Center: Studio-Grade Realistic Seasonal Botanical Tree SVG */}
      <div className="flex-1 flex items-center justify-center min-h-[268px]">
        <svg
          viewBox="0 0 400 340"
          className="w-full max-w-[400px] h-[272px] sm:h-[302px]"
          role="img"
          aria-label={`Realistic ${seasonMeta.label} tree in ${consistency.stageLabel} stage (${consistency.pct}% ${period} consistency, level ${level}, ${totalXp} XP)`}
        >
          <defs>
            <radialGradient id="canopyAtmosphere" cx="50%" cy="42%" r="46%">
              <stop offset="0%" stopColor={cfg.skyGlow} />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
            <linearGradient id="realisticBarkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={cfg.barkLight} />
              <stop offset="42%" stopColor={cfg.barkMid} />
              <stop offset="100%" stopColor={cfg.barkDark} />
            </linearGradient>
          </defs>

          {/* Subtle Atmospheric Glow Halo Behind Crown */}
          <circle cx="195" cy="145" r="138" fill="url(#canopyAtmosphere)" />

          {/* Monsoon Soft Rain Behind Tree */}
          {activeSeason === 'monsoon' && (
            <g stroke="rgba(165, 224, 195, 0.34)" strokeWidth="1.2" strokeLinecap="round">
              {[78, 124, 178, 238, 288, 336].map((rx, i) => (
                <line
                  key={`mr_${rx}`}
                  x1={rx}
                  y1={28 + (i % 3) * 24}
                  x2={rx - 10}
                  y2={58 + (i % 3) * 24}
                  className="animate-rain-streak"
                  style={{ animationDelay: `${i * 0.22}s` }}
                />
              ))}
            </g>
          )}

          {/* Layered Natural Hill Mound + Dappled Ground Shadow */}
          <ellipse cx="196" cy="308" rx="140" ry="20" fill={cfg.hillBack} />
          <ellipse cx="196" cy="301" rx="102" ry="14" fill={cfg.hillFront} />
          <ellipse cx="196" cy="298" rx="68" ry="8.5" fill={cfg.castShadow} />

          {/* Grass Tufts & Moss Around Exposed Roots */}
          <g stroke={cfg.mossTint} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.85">
            <path d="M 140 301 Q 136 293 132 289" />
            <path d="M 144 301 Q 146 294 148 291" />
            <path d="M 244 302 Q 248 294 252 290" />
            <path d="M 248 302 Q 246 295 244 291" />
          </g>

          {/* Sculptural S-Curved Trunk, Gripping Roots & Calligraphic Asymmetric Boughs */}
          <g>
            {/* Exposed gripping roots flaring organically into soil */}
            <path
              d="M 146 303 C 166 296, 175 280, 178 256 C 181 226, 179 200, 172 178 L 200 176 C 197 198, 198 224, 206 254 C 214 279, 226 295, 248 303 C 232 300, 219 296, 210 293 C 204 299, 196 301, 189 294 C 182 301, 174 300, 168 294 C 159 297, 152 301, 146 303 Z"
              fill="url(#realisticBarkGrad)"
            />

            {/* Realistic bark fissures & natural trunk curve lines */}
            <g stroke={cfg.barkCrease} strokeLinecap="round" fill="none" opacity="0.62">
              <path d="M 184 290 C 185 262, 186 226, 182 190" strokeWidth="1.5" />
              <path d="M 193 284 C 191 252, 192 220, 193 184" strokeWidth="1.2" />
              <path d="M 164 296 C 175 286, 180 272, 182 254" strokeWidth="1.2" />
              <path d="M 228 296 C 214 285, 206 270, 202 250" strokeWidth="1.2" />
              <ellipse cx="187" cy="236" rx="2.4" ry="4.6" fill={cfg.barkCrease} stroke="none" opacity="0.55" />
            </g>

            {/* Primary Asymmetric Sweeping Sakura / Forest Boughs (dark underside + sunlit upper bark) */}
            <g fill="none" strokeLinecap="round">
              {/* Wide sweeping left weeping bough */}
              <path d="M 177 186 C 148 174, 114 166, 72 164" stroke={cfg.barkDark} strokeWidth="9" />
              <path d="M 177 184 C 148 172, 114 164, 72 162" stroke={cfg.barkLight} strokeWidth="2.6" opacity="0.72" />

              {/* Left-upper diagonal bough */}
              <path d="M 179 178 C 146 150, 122 124, 94 104" stroke={cfg.barkDark} strokeWidth="7.8" />
              <path d="M 179 176 C 146 148, 122 122, 94 102" stroke={cfg.barkLight} strokeWidth="2.2" opacity="0.72" />

              {/* Center-left rising crown bough */}
              <path d="M 182 174 C 170 138, 156 102, 146 66" stroke={cfg.barkDark} strokeWidth="6.8" />
              <path d="M 182 172 C 170 136, 156 100, 146 64" stroke={cfg.barkLight} strokeWidth="2" opacity="0.72" />

              {/* Center-right gracefully arched crown bough */}
              <path d="M 190 174 C 194 134, 206 96, 218 60" stroke={cfg.barkDark} strokeWidth="6.8" />
              <path d="M 190 172 C 194 132, 206 94, 218 58" stroke={cfg.barkLight} strokeWidth="2" opacity="0.72" />

              {/* Right reaching bough */}
              <path d="M 194 180 C 224 150, 252 124, 284 106" stroke={cfg.barkDark} strokeWidth="7.8" />
              <path d="M 194 178 C 224 148, 252 122, 284 104" stroke={cfg.barkLight} strokeWidth="2.2" opacity="0.72" />

              {/* Far-right graceful arching bough */}
              <path d="M 196 186 C 232 172, 270 162, 314 158" stroke={cfg.barkDark} strokeWidth="8.4" />
              <path d="M 196 184 C 232 170, 270 160, 314 156" stroke={cfg.barkLight} strokeWidth="2.5" opacity="0.72" />
            </g>

            {/* Tapering Fine Secondary Twigs Reaching Every Anchor */}
            <g stroke={cfg.barkMid} strokeLinecap="round" fill="none">
              <path d="M 118 166 C 98 152, 84 144, 72 140" strokeWidth="3" />
              <path d="M 94 166 C 76 172, 66 178, 58 184" strokeWidth="2.5" />
              <path d="M 138 138 C 120 128, 108 122, 98 118" strokeWidth="3" />
              <path d="M 124 118 C 120 100, 120 90, 122 86" strokeWidth="2.6" />
              <path d="M 164 114 C 148 96, 144 82, 144 62" strokeWidth="2.6" />
              <path d="M 164 90 C 170 72, 172 60, 174 54" strokeWidth="2.4" />
              <path d="M 200 108 C 196 86, 198 68, 202 50" strokeWidth="2.6" />
              <path d="M 210 96 C 228 80, 238 70, 248 62" strokeWidth="2.7" />
              <path d="M 244 132 C 250 110, 256 96, 260 84" strokeWidth="2.8" />
              <path d="M 264 120 C 280 114, 294 114, 304 118" strokeWidth="2.6" />
              <path d="M 262 164 C 282 148, 296 142, 310 138" strokeWidth="2.8" />
              <path d="M 284 162 C 302 168, 314 174, 322 178" strokeWidth="2.5" />
              <path d="M 224 162 C 238 148, 248 140, 256 136" strokeWidth="2.6" />
            </g>

            {/* Winter Snow Ribbons Nestled Along Upper Surfaces of Branches */}
            {activeSeason === 'winter' && (
              <g fill="none" stroke="#F4FAFD" strokeLinecap="round" opacity="0.92">
                <path d="M 176 181 C 148 169, 114 161, 76 159" strokeWidth="3.2" />
                <path d="M 178 173 C 148 145, 124 119, 98 100" strokeWidth="2.8" />
                <path d="M 190 169 C 195 131, 206 94, 218 59" strokeWidth="2.6" />
                <path d="M 194 175 C 224 145, 252 119, 282 102" strokeWidth="2.8" />
                <path d="M 197 181 C 232 167, 270 157, 310 154" strokeWidth="3.1" />
              </g>
            )}
          </g>

          {/* Stage 0 / 1 Tight Swollen Buds Along Twigs (always gives life at low consistency) */}
          {consistency.stage <= 1 && (
            <g>
              {dormantBuds.map((b, idx) => (
                <g key={`bud_${idx}`} transform={`translate(${b.x}, ${b.y})`}>
                  <path d="M -3 3 Q 0 6 3 3 L 0 -1 Z" fill="#4E7E54" />
                  <path
                    d="M -2.5 2 C -3.5 -3, -1 -7, 0 -8.5 C 1 -7, 3.5 -3, 2.5 2 Z"
                    fill={
                      activeSeason === 'spring'
                        ? '#F2A3B8'
                        : activeSeason === 'monsoon'
                        ? '#65B883'
                        : activeSeason === 'autumn'
                        ? '#E59446'
                        : '#DCECF4'
                    }
                  />
                </g>
              ))}
            </g>
          )}

          {/* Stages 1–4: Season-True Botanical Clusters */}
          {visibleAnchors.map((anchor, idx) => {
            if (activeSeason === 'monsoon') {
              return (
                <MonsoonLeafSpray
                  key={`mon_${idx}`}
                  x={anchor.x}
                  y={anchor.y}
                  s={anchor.s}
                  idx={idx}
                />
              );
            }
            if (activeSeason === 'autumn') {
              return (
                <AutumnMapleCluster
                  key={`aut_${idx}`}
                  x={anchor.x}
                  y={anchor.y}
                  s={anchor.s}
                  idx={idx}
                />
              );
            }
            if (activeSeason === 'winter') {
              return (
                <WinterFrostCluster
                  key={`win_${idx}`}
                  x={anchor.x}
                  y={anchor.y}
                  s={anchor.s}
                  stage={consistency.stage}
                  idx={idx}
                />
              );
            }
            return (
              <SakuraBlossomCluster
                key={`sak_${idx}`}
                x={anchor.x}
                y={anchor.y}
                s={anchor.s}
                stage={consistency.stage}
                idx={idx}
              />
            );
          })}

          {/* Seasonal Ground Accents + Drifting Motion (Stages 2–4) */}
          {activeSeason === 'spring' && consistency.stage >= 2 && (
            <>
              <g opacity="0.92">
                <ellipse cx="128" cy="300" rx="3.4" ry="1.8" transform="rotate(-14 128 300)" fill="#F2A3B8" />
                <ellipse cx="256" cy="301" rx="3.2" ry="1.7" transform="rotate(18 256 301)" fill="#FCE0E8" />
                <ellipse cx="222" cy="296" rx="2.8" ry="1.5" transform="rotate(-20 222 296)" fill="#FFF4F7" />
              </g>
              <g>
                <path d="M 118 192 C 115 189, 117 185, 121 186 C 123 189, 121 193, 118 192 Z" fill="#FAD2DF" className="animate-petal-float" />
                <path d="M 254 186 C 251 183, 253 179, 257 180 C 259 183, 257 187, 254 186 Z" fill="#FCE2EA" className="animate-petal-float" style={{ animationDelay: '1.7s' }} />
              </g>
            </>
          )}

          {activeSeason === 'autumn' && consistency.stage >= 2 && (
            <>
              <g opacity="0.94">
                <ellipse cx="126" cy="301" rx="4" ry="2" transform="rotate(-18 126 301)" fill="#D96B43" />
                <ellipse cx="262" cy="302" rx="4.2" ry="2" transform="rotate(20 262 302)" fill="#EC9E46" />
                <ellipse cx="218" cy="297" rx="3.5" ry="1.8" transform="rotate(-10 218 297)" fill="#F4C762" />
              </g>
              <g>
                <ellipse cx="128" cy="192" rx="4.5" ry="2.2" fill="#DF743C" className="animate-petal-float" />
                <ellipse cx="258" cy="184" rx="4.2" ry="2" fill="#F4C762" className="animate-petal-float" style={{ animationDelay: '1.5s' }} />
              </g>
            </>
          )}

          {activeSeason === 'winter' && (
            <g fill="#F8FCFF">
              {[92, 148, 206, 268, 316].map((sx, i) => (
                <circle
                  key={`ws_${sx}`}
                  cx={sx}
                  cy={68 + (i % 3) * 32}
                  r={i % 2 === 0 ? 2.2 : 1.6}
                  className="animate-snow-drift"
                  style={{ animationDelay: `${i * 0.7}s` }}
                />
              ))}
            </g>
          )}
        </svg>
      </div>

      {/* Footer Row: XP Bar + Today Stats */}
      <div className="space-y-2 pt-0.5">
        <div className="forest-progress-track h-2 w-full rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.round((xpIntoLevel / xpPerLevel) * 100)}%`,
              background: `linear-gradient(90deg, ${cfg.barFrom} 0%, ${cfg.barTo} 100%)`,
            }}
          />
        </div>
        <div className="flex items-center justify-between text-xs font-medium forest-card-muted">
          <span className="tabular-nums">
            {xpIntoLevel} of {xpPerLevel} XP
          </span>
          <span className="font-semibold tabular-nums" style={{ color: cfg.accentText }}>
            {todayXp} earned today
          </span>
        </div>
      </div>
    </section>
  );
}
