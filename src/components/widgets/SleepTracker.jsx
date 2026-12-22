import { useCallback, useMemo, useRef, useState } from 'react';
import { Check, Minus, Moon, Plus, RotateCcw } from 'lucide-react';
import { getTodayKey, isSleepHabit, shiftDateKey, useBloom } from '../../context/BloomContext';

const ARC_CX = 140;
const ARC_CY = 128;
const ARC_R = 88;
const MIN_HOURS = 4;
const MAX_HOURS = 12;
const TARGET_SLEEP_HOURS = 7.5;

function getSleepBadge(hours) {
  if (typeof hours !== 'number') {
    return {
      label: 'Not logged',
      style: 'bg-white/[0.08] text-[#CBD5E1] border-white/15',
    };
  }
  if (hours < 6) {
    return {
      label: 'Needs rest',
      style: 'bg-[#F5D3CA]/15 text-[#F8C6B9] border-[#F5D3CA]/30',
    };
  }
  if (hours < 7.5) {
    return {
      label: 'Light rest',
      style: 'bg-[#B9D8F7]/15 text-[#CBE3FB] border-[#B9D8F7]/30',
    };
  }
  if (hours <= 9.5) {
    return {
      label: 'Well rested',
      style: 'bg-[#B7E3C6]/15 text-[#C6EFD3] border-[#B7E3C6]/35',
    };
  }
  return {
    label: 'Deeply restored',
    style: 'bg-[#D7C7F7]/15 text-[#E4DAFA] border-[#D7C7F7]/35',
  };
}

function getBarColorClass(hrs, isToday) {
  if (typeof hrs !== 'number') return 'bg-transparent';
  if (isToday) return 'bg-gradient-to-t from-[#8B96E8] to-[#F7DC94]';
  if (hrs < 6) return 'bg-[#E59B8C]/85';
  if (hrs < 7.5) return 'bg-[#7A9BE0]/85';
  return 'bg-[#86C79F]/85';
}

const STARS = [
  { cx: 36, cy: 36, r: 1.6, delay: '0s' },
  { cx: 74, cy: 22, r: 1.2, delay: '0.8s' },
  { cx: 112, cy: 18, r: 1.9, delay: '1.5s' },
  { cx: 175, cy: 22, r: 1.4, delay: '0.4s' },
  { cx: 215, cy: 34, r: 1.7, delay: '1.9s' },
  { cx: 248, cy: 58, r: 1.2, delay: '1.1s' },
  { cx: 26, cy: 76, r: 1.3, delay: '2.2s' },
  { cx: 256, cy: 96, r: 1.5, delay: '0.6s' },
];

export default function SleepTracker() {
  const { data, setSleepHours, clearSleepHours } = useBloom();
  const today = getTodayKey();
  const rawToday = data.sleepByDate?.[today];
  const isLogged = typeof rawToday === 'number' && Number.isFinite(rawToday);
  const displayHours = isLogged ? rawToday : 8; // visual anchor only when unlogged

  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const hasSleepHabit = useMemo(
    () => (data.habits || []).some((h) => isSleepHabit(h)),
    [data.habits]
  );

  const t = (displayHours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS);
  const theta = Math.PI * (1 - t);
  const moonX = ARC_CX + ARC_R * Math.cos(theta);
  const moonY = ARC_CY - ARC_R * Math.sin(theta);

  const updateHoursFromPointer = useCallback(
    (clientX, clientY) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const svgX = ((clientX - rect.left) / rect.width) * 280;
      const svgY = ((clientY - rect.top) / rect.height) * 156;

      const dx = svgX - ARC_CX;
      const dy = Math.max(0, ARC_CY - svgY);
      const angle = Math.atan2(dy, dx);
      const progress = Math.max(0, Math.min(1, 1 - angle / Math.PI));
      const rawHours = MIN_HOURS + progress * (MAX_HOURS - MIN_HOURS);
      const snapped = Math.round(rawHours * 2) / 2;
      setSleepHours(today, snapped);
    },
    [setSleepHours, today]
  );

  const handleArcPointerDown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setDragging(true);
    svgRef.current?.setPointerCapture?.(e.pointerId);
    updateHoursFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    e.preventDefault();
    updateHoursFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    if (!dragging) return;
    setDragging(false);
    svgRef.current?.releasePointerCapture?.(e.pointerId);
  };

  // Last 7 days pill bars + honest 7-day average, sleep debt & >=7h streak
  const { weekBars, avg7d, debt7d, sleepStreak, loggedCount } = useMemo(() => {
    const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    let sum = 0;
    let count = 0;

    const bars = Array.from({ length: 7 }, (_, i) => {
      const key = shiftDateKey(today, -(6 - i));
      const [y, m, d] = key.split('-').map(Number);
      const dayChar = letters[new Date(y, m - 1, d).getDay()];
      const raw = data.sleepByDate?.[key];
      const hrs = typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
      if (hrs !== null) {
        sum += hrs;
        count += 1;
      }
      const pct = hrs === null ? 0 : Math.min(100, Math.max(24, Math.round((hrs / 10) * 100)));
      return { key, dayChar, hrs, pct, isToday: key === today };
    });

    // Consecutive nights >= 7h ending today or yesterday
    let streak = 0;
    let cursor =
      typeof data.sleepByDate?.[today] === 'number' && data.sleepByDate[today] >= 7
        ? today
        : shiftDateKey(today, -1);
    while (typeof data.sleepByDate?.[cursor] === 'number' && data.sleepByDate[cursor] >= 7) {
      streak += 1;
      cursor = shiftDateKey(cursor, -1);
    }

    const avg = count > 0 ? Math.round((sum / count) * 10) / 10 : null;
    const debt = count > 0 ? Math.round((count * TARGET_SLEEP_HOURS - sum) * 10) / 10 : null;

    return { weekBars: bars, avg7d: avg, debt7d: debt, sleepStreak: streak, loggedCount: count };
  }, [data.sleepByDate, today]);

  const badge = getSleepBadge(isLogged ? rawToday : null);
  const arcPathFull = `M ${ARC_CX - ARC_R} ${ARC_CY} A ${ARC_R} ${ARC_R} 0 0 1 ${ARC_CX + ARC_R} ${ARC_CY}`;
  const arcPathActive = `M ${ARC_CX - ARC_R} ${ARC_CY} A ${ARC_R} ${ARC_R} 0 0 1 ${moonX} ${moonY}`;

  const nudgeSleep = (delta) => {
    const base = isLogged ? rawToday : 7.5;
    setSleepHours(today, Math.max(MIN_HOURS, Math.min(MAX_HOURS, base + delta)));
  };

  return (
    <section className="sleep-night-card rounded-2xl bg-gradient-to-b from-[#1C2144] via-[#171B39] to-[#12152E] border border-[#2C3360] p-5 shadow-bloom text-white flex flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#FAF7F0]">
            Sleep
          </h2>
          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${badge.style}`}>
            {badge.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {isLogged && (
            <button
              type="button"
              onClick={() => clearSleepHours(today)}
              title="Clear today's sleep log"
              aria-label="Clear today's sleep log"
              className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center text-[#A7B0D8] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#F6E3A5]">
            <Moon className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Night Sky & Interactive Tap-or-Drag Crescent Arc */}
      <div className="rounded-xl bg-[#10132B]/70 border border-[#29305C] px-2 pt-2 pb-2 flex flex-col items-center gap-1.5">
        <svg
          ref={svgRef}
          viewBox="0 0 280 156"
          className="w-full max-w-[270px] h-[142px] touch-pan-y select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Sleep hours logged"
          aria-valuemin={MIN_HOURS}
          aria-valuemax={MAX_HOURS}
          aria-valuenow={isLogged ? rawToday : undefined}
          aria-valuetext={isLogged ? `${rawToday} hours` : 'Not logged'}
        >
          <defs>
            <radialGradient id="moonGlowDark" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBE7A1" stopOpacity={isLogged ? '0.65' : '0.28'} />
              <stop offset="100%" stopColor="#FBE7A1" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sleepArcGlowDark" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8B96E8" />
              <stop offset="100%" stopColor="#F7DC94" />
            </linearGradient>
          </defs>

          {STARS.map((star, idx) => (
            <circle
              key={idx}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill="#F7F1D5"
              className="animate-twinkle"
              style={{ animationDelay: star.delay }}
            />
          ))}

          {/* Base arc track */}
          <path
            d={arcPathFull}
            fill="none"
            stroke="#2D3566"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={isLogged ? undefined : '4 7'}
          />

          {/* Active glowing arc — only drawn when actually logged */}
          {isLogged && (
            <path
              d={arcPathActive}
              fill="none"
              stroke="url(#sleepArcGlowDark)"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          )}

          {/* Wide invisible hit arc so tapping anywhere logs immediately */}
          <path
            d={arcPathFull}
            fill="none"
            stroke="transparent"
            strokeWidth="30"
            strokeLinecap="round"
            style={{ touchAction: 'none' }}
            className="cursor-pointer"
            onPointerDown={handleArcPointerDown}
          />

          {/* Center readout */}
          <text
            x={ARC_CX}
            y={102}
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontSize={isLogged ? '32' : '28'}
            fontWeight="500"
            fill={isLogged ? '#FAF7F0' : '#7E87B5'}
          >
            {isLogged ? `${rawToday}h` : '—'}
          </text>
          <text x={ARC_CX} y={122} textAnchor="middle" fontSize="10.5" fontWeight="500" fill="#A7B0D8">
            {isLogged ? 'Tap or drag to adjust' : 'Tap or drag the arc to log'}
          </text>

          {/* Draggable Moon Knob */}
          <g
            transform={`translate(${moonX}, ${moonY})`}
            onPointerDown={handleArcPointerDown}
            style={{ touchAction: 'none' }}
            className="touch-none cursor-grab active:cursor-grabbing"
          >
            <circle r="24" fill="transparent" />
            <circle r={dragging ? 25 : 20} fill="url(#moonGlowDark)" />
            <circle
              r="13"
              fill={isLogged ? '#232952' : '#1A2040'}
              stroke={isLogged ? '#F7DC94' : '#7E87B5'}
              strokeWidth="2"
              strokeDasharray={isLogged ? undefined : '3 3'}
            />
            <path
              d="M-2 -6.5 A6.5 6.5 0 1 0 5.5 3.8 A5 5 0 1 1 -2 -6.5 Z"
              fill={isLogged ? '#FBE7A1' : '#9AA4D2'}
            />
          </g>
        </svg>

        {/* Quick -0.5h / +0.5h stepper + Sleep habit sync badge */}
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => nudgeSleep(-0.5)}
            aria-label="Subtract 30 minutes of sleep"
            className="min-h-[30px] px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/15 border border-white/10 text-[11px] font-semibold text-[#D6DCF5] flex items-center gap-1 cursor-pointer"
          >
            <Minus className="w-3 h-3" />
            <span>0.5h</span>
          </button>

          {hasSleepHabit && isLogged && rawToday >= 7 ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B7E3C6]">
              <Check className="w-3 h-3" />
              <span>Sleep habit synced</span>
            </span>
          ) : (
            <span className="text-[10px] text-[#8B96C8]">
              {hasSleepHabit ? '≥ 7h checks Sleep habit' : 'Goal: 7.5h / night'}
            </span>
          )}

          <button
            type="button"
            onClick={() => nudgeSleep(0.5)}
            aria-label="Add 30 minutes of sleep"
            className="min-h-[30px] px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/15 border border-white/10 text-[11px] font-semibold text-[#D6DCF5] flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>0.5h</span>
          </button>
        </div>
      </div>

      {/* 7-Day Average / Debt / Streak Stats */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-xl bg-white/[0.05] border border-white/[0.08] py-1.5 px-1">
          <span className="block text-[9.5px] uppercase tracking-wider text-[#8B96C8] font-semibold">
            7d Avg
          </span>
          <span className="text-xs font-semibold text-[#FAF7F0] tabular-nums">
            {avg7d !== null ? `${avg7d}h` : '—'}
          </span>
        </div>
        <div className="rounded-xl bg-white/[0.05] border border-white/[0.08] py-1.5 px-1">
          <span className="block text-[9.5px] uppercase tracking-wider text-[#8B96C8] font-semibold">
            Debt
          </span>
          <span
            className={`text-xs font-semibold tabular-nums ${
              debt7d === null
                ? 'text-[#FAF7F0]'
                : debt7d > 0.5
                ? 'text-[#F8C6B9]'
                : 'text-[#B7E3C6]'
            }`}
          >
            {debt7d === null
              ? '—'
              : debt7d > 0.2
              ? `-${debt7d}h`
              : debt7d < -0.5
              ? `+${Math.abs(debt7d)}h`
              : 'Balanced'}
          </span>
        </div>
        <div className="rounded-xl bg-white/[0.05] border border-white/[0.08] py-1.5 px-1">
          <span className="block text-[9.5px] uppercase tracking-wider text-[#8B96C8] font-semibold">
            7h+ Streak
          </span>
          <span className="text-xs font-semibold text-[#F7DC94] tabular-nums">
            {sleepStreak > 0 ? `${sleepStreak}d` : loggedCount > 0 ? '0d' : '—'}
          </span>
        </div>
      </div>

      {/* Bottom Row: 7 Rounded Pill Bars (Empty muted slot when unlogged) */}
      <div className="grid grid-cols-7 gap-1.5">
        {weekBars.map((bar) => (
          <div
            key={bar.key}
            title={bar.hrs !== null ? `${bar.key}: ${bar.hrs}h` : `${bar.key}: Not logged`}
            className="flex flex-col items-center gap-1"
          >
            <div
              className={`w-full h-11 rounded-full p-0.5 flex items-end overflow-hidden border ${
                bar.hrs === null
                  ? 'bg-white/[0.03] border-dashed border-white/[0.12]'
                  : 'bg-white/[0.08] border-transparent'
              }`}
            >
              {bar.hrs !== null && (
                <div
                  className={`w-full rounded-full transition-all duration-300 ${getBarColorClass(
                    bar.hrs,
                    bar.isToday
                  )}`}
                  style={{ height: `${bar.pct}%` }}
                />
              )}
            </div>
            <span
              className={`text-[10px] font-semibold ${
                bar.isToday ? 'text-[#F7DC94]' : bar.hrs !== null ? 'text-[#A7B0D8]' : 'text-[#6670A0]'
              }`}
            >
              {bar.dayChar}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
