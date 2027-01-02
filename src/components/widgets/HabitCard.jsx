import { useEffect, useId, useRef, useState } from 'react';
import {
  Ban,
  BookOpen,
  Check,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Home,
  Languages,
  Laptop,
  Moon,
  Pencil,
  PenLine,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import {
  calculateHabitStreak,
  getTodayKey,
  isSleepHabit,
  isWaterHabit,
  PASTEL_THEMES,
  shiftDateKey,
  useBloom,
} from '../../context/BloomContext';

function getHabitIconComponent(habit) {
  const id = habit.id || '';
  const title = (habit.title || '').toLowerCase();

  if (isWaterHabit(habit) || title.includes('water')) return Droplets;
  if (id === 'hab_gym' || title.includes('gym') || title.includes('workout')) return Dumbbell;
  if (isSleepHabit(habit) || title.includes('sleep')) return Moon;
  if (id === 'hab_meditation' || title.includes('meditat')) return Wind;
  if (id === 'hab_read' || title === 'read' || title.includes('book')) return BookOpen;
  if (id === 'hab_deepwork' || title.includes('deep work') || title.includes('focus')) return Laptop;
  if (id === 'hab_skincare_am' || title.includes('skincare am')) return Sun;
  if (id === 'hab_skincare_pm' || title.includes('skincare')) return Sparkles;
  if (id === 'hab_nospend' || title.includes('no-spend') || title.includes('spend')) return Ban;
  if (id === 'hab_family' || title.includes('call') || title.includes('family')) return Phone;
  if (id === 'hab_steps' || title.includes('step') || title.includes('walk')) return Footprints;
  if (id === 'hab_journal' || title.includes('journal')) return PenLine;
  if (id === 'hab_language' || title.includes('language')) return Languages;
  if (id === 'hab_clean' || title.includes('clean')) return Home;
  return Sprout;
}

function SceneMiniBadge({ scene, done, petalColor, accentColor }) {
  const uid = useId().replace(/:/g, '');
  if (scene === 'coral-reef') {
    return (
      <svg viewBox="0 0 34 32" className="w-8 h-8 shrink-0 overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id={`mp_${uid}`} cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#FCE9F4" />
            <stop offset="100%" stopColor="#BED9F2" />
          </radialGradient>
        </defs>
        <ellipse cx="17" cy="28" rx="11" ry="2.6" fill="rgba(10,16,32,0.22)" />
        <path
          d={done ? 'M 5 16 C 4 5, 30 5, 29 16 Q 17 19 5 16 Z' : 'M 5 21 C 4 12, 30 12, 29 21 Q 17 24 5 21 Z'}
          fill={done ? '#F5ECF9' : '#C8C5DA'}
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="0.7"
          style={{ transition: 'all 360ms ease' }}
        />
        <path
          d={done ? 'M 11 9 L 13 17 M 17 8 L 17 17 M 23 9 L 21 17' : 'M 11 15 L 13 22 M 17 14 L 17 22 M 23 15 L 21 22'}
          stroke="rgba(120,104,142,0.34)"
          strokeWidth="0.7"
          strokeLinecap="round"
        />
        {done && (
          <g>
            <circle cx="17" cy="19" r="7.5" fill="rgba(255,244,252,0.38)" />
            <circle cx="17" cy="19" r="4.6" fill={`url(#mp_${uid})`} />
            <circle cx="15.5" cy="17.5" r="1.4" fill="#FFFFFF" />
          </g>
        )}
        <path d="M 4 22 Q 17 30 30 22 Q 17 26 4 22 Z" fill={done ? '#D8CDE8' : '#9EA4BD'} />
      </svg>
    );
  }
  if (scene === 'koi-pond') {
    return (
      <svg viewBox="0 0 34 32" className="w-8 h-8 shrink-0 overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={`ml_${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#D7769B" />
            <stop offset="60%" stopColor="#F6B0C9" />
            <stop offset="100%" stopColor="#FFF5F8" />
          </linearGradient>
        </defs>
        <path d="M 17 22 L 28 19 A 12 6.5 0 1 1 26 16 Z" fill={done ? '#4F9465' : '#3E7A56'} />
        <path d="M 17 22 L 9 20 M 17 22 L 13 26 M 17 22 L 22 25" stroke="rgba(195,240,204,0.34)" strokeWidth="0.5" />
        {done ? (
          <g>
            <circle cx="17" cy="16" r="8" fill="rgba(255,204,226,0.3)" />
            {[-48, -22, 0, 22, 48].map((deg) => (
              <path
                key={deg}
                d="M 17 19 C 14.2 15.5, 14.2 10.5, 17 8 C 19.8 10.5, 19.8 15.5, 17 19 Z"
                fill={`url(#ml_${uid})`}
                transform={`rotate(${deg} 17 19)`}
              />
            ))}
            <ellipse cx="17" cy="17.2" rx="2.6" ry="1.8" fill="#E39D28" />
            <circle cx="16.4" cy="16.8" r="0.6" fill="#FFF3B2" />
          </g>
        ) : (
          <path d="M 14.8 19 C 14.2 15, 15.8 11.8, 17 11 C 18.2 11.8, 19.8 15, 19.2 19 Z" fill={`url(#ml_${uid})`} opacity="0.82" />
        )}
      </svg>
    );
  }
  if (scene === 'night-sky') {
    return (
      <svg viewBox="0 0 32 32" className="w-7 h-7 shrink-0 overflow-visible" aria-hidden="true">
        {done && <circle cx="16" cy="16" r="11" fill="rgba(220,235,255,0.32)" />}
        <path
          d="M 16 5 L 19 13 L 27 16 L 19 19 L 16 27 L 13 19 L 5 16 L 13 13 Z"
          fill={done ? '#FFFFFF' : 'rgba(175,190,225,0.45)'}
        />
      </svg>
    );
  }
  if (scene === 'meadow') {
    return (
      <svg viewBox="0 0 34 34" className="w-8 h-8 shrink-0 overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id={`mf_${uid}`} cx="50%" cy="85%" r="85%">
            <stop offset="0%" stopColor={accentColor} />
            <stop offset="52%" stopColor={petalColor} />
            <stop offset="100%" stopColor="#FFF7FA" />
          </radialGradient>
        </defs>
        <path d="M 17 31 Q 17.8 24 17 15" stroke="#4D8859" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M 17 26 C 11 23, 9.5 18.5, 11 15.5 C 14 17, 15.8 21, 17 26 Z" fill="#5D9B69" />
        <path d="M 17 25 C 23 22, 24.5 17.5, 23 14.5 C 20 16, 18.2 20, 17 25 Z" fill="#78B884" />
        {done ? (
          <g transform="translate(17, 13.5)">
            {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
              <path
                key={deg}
                d="M 0 0 C -2.2 -2.2, -2.6 -6.8, -0.7 -7.8 L 0 -7 L 0.7 -7.8 C 2.6 -6.8, 2.2 -2.2, 0 0 Z"
                fill={`url(#mf_${uid})`}
                opacity={idx % 2 === 0 ? 1 : 0.88}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.4" fill="#DC9E26" />
            <circle cx="-0.6" cy="-0.6" r="0.7" fill="#FFF3B2" />
          </g>
        ) : (
          <g transform="translate(17, 15)">
            <path d="M -2 1 C -2.6 -2.2, -1 -5.2, 0 -6 C 1 -5.2, 2.6 -2.2, 2 1 Z" fill={petalColor} opacity="0.88" />
            <path d="M -2.5 1 Q 0 3 2.5 1 L 0 -1 Z" fill="#467E53" />
          </g>
        )}
      </svg>
    );
  }
  // winter-village & fallback translucent glass ornament
  return (
    <span
      aria-hidden="true"
      className="relative shrink-0 w-7 h-7 rounded-full transition-all duration-500 overflow-hidden"
      style={{
        background: done
          ? `radial-gradient(circle at 30% 26%, #FFFFFF 0%, ${petalColor} 46%, ${accentColor} 100%)`
          : `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.58) 0%, ${petalColor}36 52%, rgba(92,98,128,0.22) 100%)`,
        boxShadow: done
          ? `0 0 18px ${accentColor}66, inset -2px -3px 6px rgba(0,0,0,0.2), inset 1px 1px 3px rgba(255,255,255,0.85)`
          : `inset -2px -2px 5px rgba(0,0,0,0.16), inset 1px 1px 2px rgba(255,255,255,0.4)`,
        transform: done ? 'scale(1.1)' : 'scale(0.84)',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: '4px',
          left: '5px',
          width: '9px',
          height: '5px',
          borderRadius: '9999px',
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          transform: 'rotate(-28deg)',
          filter: 'blur(0.4px)',
        }}
      />
    </span>
  );
}

export default function HabitCard({ habit, onEdit, onDelete }) {
  const { data, toggleHabitDate, useDayOffPass } = useBloom();
  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  const heroScene = data.profile?.heroScene || 'meadow';

  const colorKey = PASTEL_THEMES[habit.color] ? habit.color : 'sage';
  const theme = PASTEL_THEMES[colorKey];

  const rescuedDates = data.usedDayOffDatesByHabit?.[habit.id] || [];
  const done = habit.completedDates.includes(today);
  const streak = calculateHabitStreak(habit.completedDates, today, rescuedDates);

  const priorStreak = calculateHabitStreak(
    habit.completedDates,
    shiftDateKey(yesterday, -1),
    rescuedDates
  );
  const missedYesterday =
    !habit.completedDates.includes(yesterday) && !rescuedDates.includes(yesterday);
  const canRescueYesterday =
    !done && missedYesterday && priorStreak >= 2 && (data.dayOffBank?.passes ?? 0) > 0;

  const isWater = isWaterHabit(habit);
  const isSleep = isSleepHabit(habit);
  const waterCount = data.waterByDate?.[today] ?? 0;
  const waterGoal = data.profile?.dailyWaterGoal || 8;
  const sleepLogged = data.sleepByDate?.[today];

  const fillPct = done
    ? 100
    : isWater
    ? Math.min(100, Math.round((waterCount / Math.max(1, waterGoal)) * 100))
    : 0;

  const subLabel = isWater
    ? `${waterCount}/${waterGoal} glasses`
    : isSleep && typeof sleepLogged === 'number'
    ? `${sleepLogged}h logged`
    : done
    ? 'Completed'
    : habit.progressLabel || 'Ready';

  const [showXpFloat, setShowXpFloat] = useState(false);
  const xpTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (xpTimerRef.current) clearTimeout(xpTimerRef.current);
    };
  }, []);

  const handleToggle = () => {
    const willComplete = !done;
    toggleHabitDate(habit.id, today);
    if (willComplete) {
      setShowXpFloat(false);
      requestAnimationFrame(() => {
        setShowXpFloat(true);
        if (xpTimerRef.current) clearTimeout(xpTimerRef.current);
        xpTimerRef.current = setTimeout(() => setShowXpFloat(false), 1150);
      });
    }
  };

  const HabitIcon = getHabitIconComponent(habit);
  const orbColor = theme.petal || theme.accent;

  return (
    <div>
      <div
        style={{
          '--orb-color': orbColor,
          '--orb-glow': theme.glow,
        }}
        className={`bloom-habit-glass habit-glass-${colorKey} ${
          done ? 'is-bloomed' : ''
        } group relative overflow-hidden rounded-[22px] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.97]`}
      >
        {/* Subtle bottom-right inner radial orb glow (illuminates smoothly on completion) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full transition-all duration-500"
          style={{
            background: `radial-gradient(circle, ${orbColor} 0%, transparent 72%)`,
            opacity: done ? 0.42 : fillPct > 0 ? 0.22 : 0.1,
            transform: done ? 'scale(1.18)' : 'scale(0.9)',
          }}
        />

        {/* Soft translucent progress fill for partial habits (e.g. Drink water) */}
        {fillPct > 0 && fillPct < 100 && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 pointer-events-none transition-all duration-500"
            style={{
              height: `${fillPct}%`,
              background: `linear-gradient(180deg, ${orbColor}35 0%, ${orbColor}18 100%)`,
              borderTop: `1px solid ${orbColor}55`,
            }}
          />
        )}

        {/* Specular sheen sweep when completed */}
        {showXpFloat && (
          <div
            aria-hidden="true"
            className="animate-sheen-3d pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20 bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />
        )}

        {showXpFloat && (
          <span className="habit-xp-float pointer-events-none absolute right-3 top-8 z-30 text-[11px] font-bold animate-xp-float">
            +10 XP
          </span>
        )}

        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={done}
          aria-label={`${habit.title} — ${done ? 'completed' : 'not completed'}`}
          className="relative z-10 w-full min-h-[126px] p-3.5 flex flex-col justify-between text-left cursor-pointer"
        >
          {/* Top Row: Completion Ring + Streak Count */}
          <div className="flex items-center gap-1.5 pr-6">
            {done ? (
              <span
                style={{
                  background: `linear-gradient(135deg, ${theme.accent}, ${orbColor})`,
                  boxShadow: `0 0 12px ${theme.glow}`,
                }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 transition-transform"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
              </span>
            ) : (
              <span
                style={{
                  borderColor: `${theme.accent}70`,
                  backgroundColor: `${theme.accent}1A`,
                  color: theme.accent,
                }}
                className="w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors"
              >
                <HabitIcon className="w-3.5 h-3.5" strokeWidth={2.1} />
              </span>
            )}

            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold opacity-75 tabular-nums">
              <Flame className="w-3 h-3 text-[#F59E0B]" />
              {streak}
            </span>

            {habit.timed && (
              <span className="w-4 h-4 rounded-full bg-white/[0.12] flex items-center justify-center opacity-70">
                <Play className="w-2 h-2 fill-current" />
              </span>
            )}
          </div>

          {/* Bottom Row: Title & Subtitle + Glowing 3D Glass / Pearl Orb Indicator */}
          <div className="flex items-end justify-between gap-1.5 mt-3 w-full">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-tight break-normal">
                {habit.title}
              </p>
              <p className="text-[11px] opacity-65 mt-0.5 truncate tabular-nums">
                {subLabel}
              </p>
            </div>

            {/* Scene-Matched 3D Miniature Badge (Opening Clam Shell, Lotus, Sprout, Star, Ornament) */}
            <SceneMiniBadge
              scene={heroScene}
              done={done}
              petalColor={orbColor}
              accentColor={theme.accent}
            />
          </div>
        </button>

        {canRescueYesterday && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              useDayOffPass(habit.id, yesterday);
            }}
            className="relative z-20 mx-2 mb-2 w-[calc(100%-1rem)] py-1 px-2 rounded-xl bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/35 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
          >
            <ShieldCheck className="w-3 h-3 shrink-0 text-[#F59E0B]" />
            <span className="truncate">Use pass · keep {priorStreak}d</span>
          </button>
        )}

        {(onEdit || onDelete) && (
          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5">
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(habit);
                }}
                aria-label={`Edit ${habit.title}`}
                title={`Edit ${habit.title}`}
                className="w-6 h-6 rounded-lg flex items-center justify-center opacity-50 hover:opacity-100 hover:bg-black/20 transition-all cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(habit.id);
                }}
                aria-label={`Delete ${habit.title}`}
                title={`Delete ${habit.title}`}
                className="hidden sm:flex w-6 h-6 rounded-lg items-center justify-center opacity-0 group-hover:opacity-75 hover:!opacity-100 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
