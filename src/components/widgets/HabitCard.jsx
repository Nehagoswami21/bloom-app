import { useEffect, useRef, useState } from 'react';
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
  if (id === 'hab_sleep' || title.includes('sleep')) return Moon;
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

function resolveHabitBotanicalVariant(habit) {
  const id = habit.id || '';
  const title = (habit.title || '').toLowerCase();
  const ft = habit.flowerType || '';

  if (id === 'hab_sleep' || id === 'hab_journal' || ft === 'bluebell' || title.includes('sleep') || title.includes('journal')) {
    return 'bluebell';
  }
  if (id === 'hab_meditation' || id === 'hab_steps' || title.includes('meditat') || title.includes('step')) {
    return 'white-sage';
  }
  if (id === 'hab_skincare_am' || id === 'hab_read' || ft === 'tulip' || title === 'read' || title.includes('skincare am')) {
    return 'peach-tulip';
  }
  if (ft === 'lavender') return 'bluebell';
  if (ft === 'hollyhock') return 'white-sage';
  if (ft === 'cosmos') return 'cosmos';
  return 'cosmos';
}

function getBudAccentColor(variant, fallbackColor) {
  if (variant === 'bluebell') return '#8D9AE0';
  if (variant === 'white-sage') return '#DCE6E0';
  if (variant === 'peach-tulip') return '#F2BCA9';
  return fallbackColor === '#8EB597' ? '#F0A6B8' : fallbackColor;
}

function HabitBotanicalSvg({ bloomed, variant, petalColor }) {
  if (!bloomed) {
    const budColor = getBudAccentColor(variant, petalColor);
    return (
      <svg viewBox="0 0 40 46" className="w-9 h-11 shrink-0" aria-hidden="true">
        <path d="M 20 42 Q 21 34 20 24" stroke="#3F6E49" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M 19.6 42 Q 20.6 34 19.6 24" stroke="#6EAA79" strokeWidth="1" strokeLinecap="round" fill="none" />
        {/* 3D Leaf pair cradling pointed dew-lit bud */}
        <path d="M 20 33 C 14 28, 11 22, 12 16 C 17 19, 19 26, 20 33 Z" fill="#467C52" />
        <path d="M 20 33 C 16 27, 13.5 22, 12 16 C 16 20, 18.5 26, 20 33 Z" fill="#70AE7C" />
        <path d="M 20 33 C 26 28, 29 22, 28 16 C 23 19, 21 26, 20 33 Z" fill="#528E5F" />
        <path d="M 20 33 C 24 27, 26.5 22, 28 16 C 24 20, 21.5 26, 20 33 Z" fill="#82C08D" />
        <path
          d="M 16.5 23 C 15.8 18, 18.2 13, 20 11.2 C 21.8 13, 24.2 18, 23.5 23 Q 20 25.2 16.5 23 Z"
          fill={budColor}
        />
        <ellipse cx="18.6" cy="17.5" rx="1.1" ry="3.1" fill="rgba(255,255,255,0.38)" />
        <path d="M 16 22.5 Q 20 25.5 24 22.5 L 20 19.5 Z" fill="#43764D" />
      </svg>
    );
  }

  const stemEndY = variant === 'white-sage' ? 14 : 18;

  return (
    <svg key="bloomed" viewBox="0 0 48 64" className="w-11 h-14 shrink-0 overflow-visible" aria-hidden="true">
      <g className="animate-bloom-pop" style={{ transformOrigin: '24px 60px' }}>
        {/* 3D organic stem + dual-toned ribbed leaves */}
        <path
          d={`M 24 60 Q 26.5 40 24 ${stemEndY}`}
          stroke="#3E6E48"
          strokeWidth="2.9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M 23.5 60 Q 26 40 23.5 ${stemEndY}`}
          stroke="#72B07E"
          strokeWidth="1.1"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 23.6 46 C 16 42, 11 36, 9.5 30 C 15 31, 20 37, 23.6 46 Z"
          fill="#447A4F"
        />
        <path
          d="M 23.6 46 C 18 40, 13.5 35, 9.5 30 C 15 32.5, 19.5 38, 23.6 46 Z"
          fill="#74B380"
        />
        <path
          d="M 22.5 44.5 Q 16 37 11 31.5"
          stroke="#A8DEB2"
          strokeWidth="0.7"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M 24.4 40 C 32 36, 37 30, 38.5 24 C 33 25, 28 31, 24.4 40 Z"
          fill="#4C8658"
        />
        <path
          d="M 24.4 40 C 30 34.5, 34.5 29.5, 38.5 24 C 33 27, 28.5 32.5, 24.4 40 Z"
          fill="#82C28E"
        />
        <path
          d="M 25.5 38.5 Q 32 31.5 37 25.5"
          stroke="#B2E6BC"
          strokeWidth="0.7"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />

        {/* Crisp 3D Layered Flower Head anchored directly at stem tip */}
        <g transform={`translate(24, ${variant === 'white-sage' ? 22 : 18})`}>
          {variant === 'bluebell' ? (
            <g>
              <circle cx="0" cy="1.8" r="10.5" fill="rgba(22, 28, 60, 0.18)" />
              {[30, 90, 150, 210, 270, 330].map((deg) => (
                <ellipse
                  key={`b_${deg}`}
                  cx="0"
                  cy="-6.8"
                  rx="4.8"
                  ry="7.2"
                  fill="#6E7AC4"
                  opacity="0.82"
                  transform={`rotate(${deg})`}
                />
              ))}
              {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <ellipse
                    cx="0"
                    cy="-7.2"
                    rx="5.4"
                    ry="7.6"
                    fill={i % 2 === 0 ? '#8D9AE0' : '#A7B4F2'}
                    opacity="0.97"
                  />
                  <ellipse cx="-1.2" cy="-7.6" rx="1.6" ry="4.5" fill="rgba(255,255,255,0.34)" />
                </g>
              ))}
              <circle cx="0" cy="0" r="4.4" fill="#3E4985" />
              <circle cx="-0.4" cy="-0.4" r="3.4" fill="#5967AD" />
              {[
                [-1.5, -1.2],
                [1.6, -1.1],
                [0, -1.9],
                [-1.3, 1.4],
                [1.4, 1.2],
              ].map(([dx, dy], i) => (
                <circle key={i} cx={dx} cy={dy} r="0.85" fill="#EEF2FF" />
              ))}
            </g>
          ) : variant === 'white-sage' ? (
            <g>
              <line x1="0" y1="6" x2="0" y2="-16" stroke="#457A50" strokeWidth="2.1" strokeLinecap="round" />
              {[
                { dx: -3.6, dy: 2.5, rx: 3.6, ry: 2.6, rot: -22, fill: '#BACBC1' },
                { dx: 3.6, dy: 1.8, rx: 3.6, ry: 2.6, rot: 22, fill: '#E4EBE6' },
                { dx: 0, dy: 0, rx: 3.4, ry: 2.7, rot: 0, fill: '#EEF4F0' },
                { dx: -3.4, dy: -2.2, rx: 3.3, ry: 2.4, rot: -24, fill: '#E4EBE6' },
                { dx: 3.4, dy: -2.8, rx: 3.3, ry: 2.4, rot: 24, fill: '#C8D6CE' },
                { dx: 0, dy: -4.6, rx: 3.1, ry: 2.4, rot: 0, fill: '#F7FAF8' },
                { dx: -2.9, dy: -7, rx: 2.9, ry: 2.2, rot: -22, fill: '#C8D6CE' },
                { dx: 2.9, dy: -7.6, rx: 2.9, ry: 2.2, rot: 22, fill: '#E9F0EC' },
                { dx: 0, dy: -9.5, rx: 2.8, ry: 2.2, rot: 0, fill: '#F5F9F6' },
                { dx: -2.1, dy: -11.8, rx: 2.4, ry: 2, rot: -16, fill: '#E4EBE6' },
                { dx: 2.1, dy: -12.2, rx: 2.4, ry: 2, rot: 16, fill: '#C8D6CE' },
                { dx: 0, dy: -14.2, rx: 2.2, ry: 2.4, rot: 0, fill: '#F8FBF9' },
                { dx: 0, dy: -16.8, rx: 1.8, ry: 2.5, rot: 0, fill: '#FFFFFF' },
              ].map((ov, i) => (
                <g key={i} transform={`rotate(${ov.rot} ${ov.dx} ${ov.dy})`}>
                  <ellipse cx={ov.dx} cy={ov.dy + 0.7} rx={ov.rx} ry={ov.ry} fill="rgba(42, 68, 52, 0.22)" />
                  <ellipse cx={ov.dx} cy={ov.dy} rx={ov.rx} ry={ov.ry} fill={ov.fill} />
                  <ellipse cx={ov.dx - 0.5} cy={ov.dy - 0.5} rx={ov.rx * 0.45} ry={ov.ry * 0.4} fill="rgba(255,255,255,0.5)" />
                </g>
              ))}
            </g>
          ) : variant === 'peach-tulip' ? (
            <g>
              <path d="M -7.5 0 C -9.5 -9, -5 -16, -0.8 -18 C 1.4 -13, 1.4 -5, -0.8 0 Z" fill="#DA8971" />
              <path d="M 7.5 0 C 9.5 -9, 5 -16, 0.8 -18 C -1.4 -13, -1.4 -5, 0.8 0 Z" fill="#F2BCA9" />
              <path
                d="M -4.8 0 C -5 -10.5, -2.2 -17, 0 -18.5 C 2.2 -17, 5 -10.5, 4.8 0 Q 0 3 -4.8 0 Z"
                fill="#FAD8CA"
              />
              <ellipse cx="-1.3" cy="-9" rx="1.2" ry="5" fill="rgba(255,255,255,0.45)" />
              <path d="M -5.2 1 Q 0 5 5.2 1 L 0 -2 Z" fill="#477A51" />
            </g>
          ) : (
            <g>
              <circle cx="0" cy="1.8" r="9.6" fill="rgba(16, 28, 20, 0.2)" />
              <circle cx="0" cy="0.8" r="3.4" fill="#46794F" />
              {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                <ellipse
                  key={`bg_${deg}`}
                  cx="0"
                  cy="-6.8"
                  rx="3.3"
                  ry="6.2"
                  fill={petalColor === '#8EB597' ? '#D67B93' : petalColor}
                  opacity="0.62"
                  transform={`rotate(${deg})`}
                />
              ))}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
                const pFill =
                  petalColor === '#8EB597'
                    ? i % 2 === 0
                      ? '#ECA2B5'
                      : '#F7C4D1'
                    : petalColor;
                return (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <ellipse cx="0" cy="-7.2" rx="3.7" ry="6.8" fill={pFill} opacity="0.98" />
                    <ellipse cx="-0.8" cy="-7.8" rx="1.2" ry="3.8" fill="rgba(255,255,255,0.38)" />
                  </g>
                );
              })}
              <circle cx="0" cy="0" r="4.3" fill="#CE861D" />
              <circle cx="-0.4" cy="-0.4" r="3.5" fill="#F8D46A" />
              <circle cx="-1.3" cy="-1.2" r="1" fill="rgba(255,255,255,0.7)" />
              <circle cx="1.2" cy="1" r="0.8" fill="#B87414" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

export default function HabitCard({ habit, onEdit, onDelete }) {
  const { data, forestStats, toggleHabitDate, useDayOffPass } = useBloom();
  const [showXpFloat, setShowXpFloat] = useState(false);
  const xpTimerRef = useRef(null);

  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  const twoDaysAgo = shiftDateKey(today, -2);

  const rescuedDates = data.usedDayOffDatesByHabit?.[habit.id] || [];
  const done = habit.completedDates.includes(today);
  const streak = calculateHabitStreak(habit.completedDates, today, rescuedDates);
  const priorStreak = calculateHabitStreak(habit.completedDates, twoDaysAgo, rescuedDates);

  const canRescueYesterday =
    !done &&
    !habit.completedDates.includes(yesterday) &&
    !rescuedDates.includes(yesterday) &&
    priorStreak > 0 &&
    forestStats.dayOffPasses > 0;

  const colorKey = PASTEL_THEMES[habit.color] ? habit.color : 'sage';
  const theme = PASTEL_THEMES[colorKey];
  const isWater = isWaterHabit(habit);
  const isRead = habit.id === 'hab_read' || habit.title.trim().toLowerCase() === 'read';

  const waterCount = data.waterByDate[today] ?? 0;
  const waterGoal = data.profile.dailyWaterGoal || 8;

  let fillPct = done ? 100 : 0;
  let subLabel = habit.progressLabel || (done ? 'Done' : 'Tap');

  if (isWater) {
    fillPct = Math.min(100, Math.round((waterCount / waterGoal) * 100));
    subLabel = `${waterCount}/${waterGoal}`;
  } else if (isRead) {
    const activeBook = data.readingList.find((b) => b.status === 'reading');
    if (done) {
      fillPct = 100;
      subLabel = 'Done';
    } else if (activeBook && activeBook.totalPages > 0) {
      fillPct = Math.round((activeBook.currentPage / activeBook.totalPages) * 100);
      subLabel = `${activeBook.currentPage}/${activeBook.totalPages}p`;
    }
  }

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
  const botanicalVariant = resolveHabitBotanicalVariant(habit);

  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });

  const handleCardPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setCardTilt({ x: nx, y: ny });
  };

  return (
    <div className="bloom-3d-stage">
      <div
        onPointerMove={handleCardPointerMove}
        onPointerLeave={() => setCardTilt({ x: 0, y: 0 })}
        style={{
          transform: `rotateX(${(-cardTilt.y * 5.5).toFixed(2)}deg) rotateY(${(cardTilt.x * 6.5).toFixed(2)}deg)`,
        }}
        className={`bloom-3d-card habit-card-${colorKey} group relative overflow-hidden rounded-2xl border-0 active:scale-[0.96]`}
      >
        {/* 3D Specular Sheen Sweep when blooming */}
        {showXpFloat && (
          <div
            aria-hidden="true"
            className="animate-sheen-3d pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20 bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />
        )}
      {/* Vertical Pastel Progress Fill with Smooth Wavy Top Edge */}
      {fillPct > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 pointer-events-none transition-all duration-500 ease-out"
          style={{
            height: `${fillPct}%`,
            backgroundColor: 'var(--habit-wash)',
          }}
        >
          {fillPct < 100 && (
            <svg
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              className="absolute -top-[10px] left-0 w-full h-[11px] block"
            >
              <path
                d="M 0 6 Q 25 0, 50 6 T 100 6 T 150 6 T 200 6 L 200 12 L 0 12 Z"
                style={{ fill: 'var(--habit-wash)' }}
              />
            </svg>
          )}
        </div>
      )}

      {/* Floating +10 XP badge on click */}
      {showXpFloat && (
        <span className="habit-xp-float pointer-events-none absolute right-3 top-7 z-30 text-[11px] font-bold animate-xp-float">
          +10 XP
        </span>
      )}

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={done}
        aria-label={`${habit.title} — ${done ? 'completed' : 'not completed'}`}
        className="relative z-10 w-full min-h-[124px] p-3 flex flex-col justify-between text-left cursor-pointer"
      >
        {/* Top Row: Soft Tinted Lucide Icon Ring (incomplete) / Solid Checkmark Circle (done) + Streak */}
        <div className="flex items-center justify-between gap-1 w-full">
          <div className="flex items-center gap-1.5">
            {done ? (
              <span
                style={{ backgroundColor: theme.accent }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 transition-transform"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
              </span>
            ) : (
              <span
                style={{
                  borderColor: `${theme.accent}66`,
                  backgroundColor: `${theme.accent}1A`,
                  color: theme.accent,
                }}
                className="w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-colors"
              >
                <HabitIcon className="w-3.5 h-3.5" strokeWidth={2.1} />
              </span>
            )}

            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#D1D5DB]">
              <Flame className="w-3 h-3 text-[#F59E0B]" />
              {streak}
            </span>

            {habit.timed && (
              <span className="w-4 h-4 rounded-full bg-white/[0.08] flex items-center justify-center text-[#9CA3AF]">
                <Play className="w-2 h-2 fill-current" />
              </span>
            )}
          </div>
        </div>

        {/* Bottom Row: Title & Progress + Matching Slender Botanical SVG */}
        <div className="flex items-end justify-between gap-1 mt-2 w-full">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[#F3F4F6] leading-snug break-words">
              {habit.title}
            </p>
            <p className="text-[11px] text-[#9CA3AF] mt-0.5 truncate">{subLabel}</p>
          </div>

          <HabitBotanicalSvg
            bloomed={done}
            variant={botanicalVariant}
            petalColor={theme.petal || '#F2A3B2'}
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
          className="relative z-20 mx-2 mb-2 w-[calc(100%-1rem)] py-1 px-2 rounded-xl bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/30 text-[10px] font-semibold text-[#FDE68A] flex items-center justify-center gap-1 cursor-pointer"
        >
          <ShieldCheck className="w-3 h-3 shrink-0" />
          <span className="truncate">Use pass · keep {priorStreak}d</span>
        </button>
      )}

      {(onEdit || onDelete) && (
        <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(habit);
              }}
              aria-label={`Edit ${habit.title}`}
              title={`Edit ${habit.title}`}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-[#F3F4F6] bg-black/15 sm:bg-transparent hover:bg-black/25 opacity-85 sm:opacity-65 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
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
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[#9CA3AF] hover:text-[#F87171] bg-black/15 sm:bg-transparent hover:bg-black/25 opacity-85 sm:opacity-65 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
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
