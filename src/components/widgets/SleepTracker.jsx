import { useCallback, useMemo, useRef, useState } from 'react';
import { Moon } from 'lucide-react';
import { getTodayKey, shiftDateKey, useBloom } from '../../context/BloomContext';

const ARC_CX = 140;
const ARC_CY = 128;
const ARC_R = 88;
const MIN_HOURS = 4;
const MAX_HOURS = 12;

function getSleepBadge(hours) {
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
  const { data, setSleepHours } = useBloom();
  const today = getTodayKey();
  const hours = data.sleepByDate?.[today] ?? 8;

  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const t = (hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS);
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

  const handlePointerDown = (e) => {
    e.preventDefault();
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateHoursFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    updateHoursFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    if (!dragging) return;
    setDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  // Last 7 days pill bars (e.g. T, F, S, S, M, T, W)
  const weekBars = useMemo(() => {
    const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return Array.from({ length: 7 }, (_, i) => {
      const key = shiftDateKey(today, -(6 - i));
      const [y, m, d] = key.split('-').map(Number);
      const dayChar = letters[new Date(y, m - 1, d).getDay()];
      const hrs = data.sleepByDate?.[key] ?? 7;
      const pct = Math.min(100, Math.max(20, Math.round((hrs / 10) * 100)));
      return { key, dayChar, hrs, pct, isToday: key === today };
    });
  }, [data.sleepByDate, today]);

  const badge = getSleepBadge(hours);
  const arcPathFull = `M ${ARC_CX - ARC_R} ${ARC_CY} A ${ARC_R} ${ARC_R} 0 0 1 ${ARC_CX + ARC_R} ${ARC_CY}`;
  const arcPathActive = `M ${ARC_CX - ARC_R} ${ARC_CY} A ${ARC_R} ${ARC_R} 0 0 1 ${moonX} ${moonY}`;

  return (
    <section className="rounded-2xl bg-gradient-to-b from-[#1C2144] via-[#171B39] to-[#12152E] border border-[#2C3360] p-5 shadow-bloom text-white flex flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#FAF7F0]">
            Sleep
          </h2>
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${badge.style}`}
          >
            {badge.label}
          </span>
        </div>

        <span className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#F6E3A5]">
          <Moon className="w-4 h-4" />
        </span>
      </div>

      {/* Night Sky & Glowing Crescent Arc */}
      <div className="rounded-xl bg-[#10132B]/70 border border-[#29305C] px-2 pt-2 pb-1 flex flex-col items-center">
        <svg
          ref={svgRef}
          viewBox="0 0 280 156"
          className="w-full max-w-[270px] h-[148px] touch-none select-none cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Sleep hours logged"
          aria-valuemin={MIN_HOURS}
          aria-valuemax={MAX_HOURS}
          aria-valuenow={hours}
        >
          <defs>
            <radialGradient id="moonGlowDark" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBE7A1" stopOpacity="0.65" />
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

          <path d={arcPathFull} fill="none" stroke="#2D3566" strokeWidth="6.5" strokeLinecap="round" />
          <path d={arcPathActive} fill="none" stroke="url(#sleepArcGlowDark)" strokeWidth="6.5" strokeLinecap="round" />

          <text
            x={ARC_CX}
            y={102}
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="32"
            fontWeight="500"
            fill="#FAF7F0"
          >
            {hours}h
          </text>
          <text x={ARC_CX} y={122} textAnchor="middle" fontSize="10.5" fontWeight="500" fill="#A7B0D8">
            Drag the moon
          </text>

          <g transform={`translate(${moonX}, ${moonY})`}>
            <circle r={dragging ? 25 : 20} fill="url(#moonGlowDark)" />
            <circle r="13" fill="#232952" stroke="#F7DC94" strokeWidth="2" />
            <path d="M-2 -6.5 A6.5 6.5 0 1 0 5.5 3.8 A5 5 0 1 1 -2 -6.5 Z" fill="#FBE7A1" />
          </g>
        </svg>
      </div>

      {/* Bottom Row: 7 Rounded Pill Bars for Days of the Week */}
      <div className="grid grid-cols-7 gap-1.5 pt-1">
        {weekBars.map((bar) => (
          <div
            key={bar.key}
            title={`${bar.key}: ${bar.hrs}h`}
            className="flex flex-col items-center gap-1"
          >
            <div className="w-full h-11 rounded-full bg-white/[0.08] p-0.5 flex items-end overflow-hidden">
              <div
                className={`w-full rounded-full transition-all duration-300 ${
                  bar.isToday
                    ? 'bg-gradient-to-t from-[#8B96E8] to-[#F7DC94]'
                    : 'bg-[#7A88D9]/75'
                }`}
                style={{ height: `${bar.pct}%` }}
              />
            </div>
            <span
              className={`text-[10px] font-semibold ${
                bar.isToday ? 'text-[#F7DC94]' : 'text-[#8B96C8]'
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
