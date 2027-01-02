import { useEffect, useRef, useState } from 'react';
import { Check, Plus, Sparkles, Sprout, Trash2, X } from 'lucide-react';
import { getTodayKey, PASTEL_THEMES, useBloom } from '../context/BloomContext';
import MeadowBanner from '../components/widgets/MeadowBanner';
import WorkPulseWidget from '../components/widgets/WorkPulseWidget';
import WeeklyInsightCard from '../components/widgets/WeeklyInsightCard';
import HealthLogWidget from '../components/widgets/HealthLogWidget';
import HabitCard from '../components/widgets/HabitCard';
import WaterTracker from '../components/widgets/WaterTracker';
import MoodCheckIn from '../components/widgets/MoodCheckIn';
import TopThreeWidget from '../components/widgets/TopThreeWidget';
import TodayScheduleWidget from '../components/widgets/TodayScheduleWidget';
import LibraryShelfWidget from '../components/widgets/LibraryShelfWidget';
import SleepTracker from '../components/widgets/SleepTracker';
import ForestWidget from '../components/widgets/ForestWidget';
import LifeBalanceWidget from '../components/widgets/LifeBalanceWidget';
import BreatheWidget from '../components/widgets/BreatheWidget';
import ConsistencyHeatmapWidget from '../components/widgets/ConsistencyHeatmapWidget';

function FlowerVineTracker({ habits, today }) {
  if (habits.length === 0) return null;

  const step = 36;
  const startX = 24;
  const totalWidth = Math.max(180, startX * 2 + Math.max(0, habits.length - 1) * step);
  const getNodeY = (idx) => (idx % 2 === 0 ? 22 : 30);

  // Build continuous smoothly undulating cubic Bezier 3D vine spine across all habits
  let vinePath = `M 8 27 Q 15 24, ${startX} ${getNodeY(0)}`;
  for (let i = 0; i < habits.length - 1; i += 1) {
    const x1 = startX + i * step;
    const y1 = getNodeY(i);
    const x2 = startX + (i + 1) * step;
    const y2 = getNodeY(i + 1);
    const cx = (x1 + x2) / 2;
    vinePath += ` C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
  }
  const endX = startX + (habits.length - 1) * step;
  const endY = getNodeY(habits.length - 1);
  vinePath += ` Q ${endX + 10} ${endY - 2}, ${totalWidth - 8} 25`;

  return (
    <div
      className="w-full sm:w-auto sm:flex-1 max-w-full overflow-x-auto py-0.5"
      aria-label="3D flower vine progress tracker"
    >
      <svg
        viewBox={`0 0 ${totalWidth} 52`}
        className="h-12 w-full sm:w-auto min-w-[210px]"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Living botanical habit vine"
      >
        <defs>
          <linearGradient id="vineStemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7DC08B" />
            <stop offset="55%" stopColor="#4F8A5B" />
            <stop offset="100%" stopColor="#2E5637" />
          </linearGradient>
          <linearGradient id="vineLeafUpper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#85C792" />
            <stop offset="100%" stopColor="#4D895B" />
          </linearGradient>
          <linearGradient id="vineLeafLower" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4B8558" />
            <stop offset="100%" stopColor="#2F5D3A" />
          </linearGradient>
          <radialGradient id="vineFlowerCore" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF7BD" />
            <stop offset="55%" stopColor="#F5C443" />
            <stop offset="100%" stopColor="#B87A14" />
          </radialGradient>
        </defs>

        {/* Soft drop shadow underneath the curving 3D vine */}
        <path
          d={vinePath}
          transform="translate(0, 2.2)"
          fill="none"
          stroke="rgba(12, 24, 15, 0.24)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Delicate curling tendrils between nodes */}
        {habits.map((habit, i) => {
          if (i % 2 !== 0) return null;
          const x = startX + i * step + 15;
          const y = 26;
          return (
            <path
              key={`tendril_${habit.id}`}
              d={`M ${x} ${y} C ${x + 4} ${y - 9}, ${x + 11} ${y - 9}, ${x + 9} ${y - 3} C ${x + 8} ${y + 1}, ${x + 4} ${y - 2}, ${x + 6} ${y - 5}`}
              fill="none"
              stroke="#67A473"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.72"
            />
          );
        })}

        {/* Main 3D shaded vine stem + top specular highlight */}
        <path
          d={vinePath}
          fill="none"
          stroke="url(#vineStemGrad)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d={vinePath}
          transform="translate(0, -0.7)"
          fill="none"
          stroke="rgba(220, 252, 226, 0.35)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Habit nodes: 3D ribbed leaves + dimensional blooming flowers or dew-tipped buds */}
        {habits.map((habit, idx) => {
          const done = habit.completedDates.includes(today);
          const theme = PASTEL_THEMES[habit.color] || PASTEL_THEMES.sage;
          const petal = theme.petal || '#F2A3B2';
          const cx = startX + idx * step;
          const cy = getNodeY(idx);
          const leafDir = idx % 2 === 0 ? 1 : -1;

          return (
            <g key={habit.id} transform={`translate(${cx}, ${cy})`}>
              <title>{`${habit.title}: ${done ? 'Bloomed' : 'Waiting to bloom'}`}</title>

              {/* Pair of 3D shaded botanical leaves hugging each node */}
              <g transform={`scale(1, ${leafDir})`}>
                <path
                  d="M -2 1 C -9 5, -14 11, -13 17 C -7 14, -3 8, -2 1 Z"
                  fill="url(#vineLeafLower)"
                />
                <path
                  d="M -2 1 C -7 6, -10 11, -13 17 C -10 10, -6 5, -2 1 Z"
                  fill="url(#vineLeafUpper)"
                />
                <path
                  d="M -2.5 2 Q -7.5 9 -12 15.5"
                  stroke="#A8DFB3"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.7"
                />

                <path
                  d="M 2 1 C 9 4, 14 10, 12 16 C 7 13, 3 7, 2 1 Z"
                  fill="url(#vineLeafUpper)"
                />
                <path
                  d="M 2.5 2 Q 7 8 11 14.5"
                  stroke="#B5E6BE"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.7"
                />
              </g>

              {done ? (
                <g className="animate-bloom-pop" style={{ transformOrigin: '0px 0px' }}>
                  {/* Calyx shadow */}
                  <circle cx="0" cy="1.8" r="7.4" fill="rgba(14, 24, 18, 0.22)" />
                  {/* Back notched shadow petals for 3D depth */}
                  {[36, 108, 180, 252, 324].map((deg) => (
                    <path
                      key={`back_${deg}`}
                      d="M 0 0 C -3.6 -3.2, -4.4 -9.5, -1 -11.2 L 0 -9.6 L 1 -11.2 C 4.4 -9.5, 3.6 -3.2, 0 0 Z"
                      fill={theme.accent || petal}
                      opacity="0.58"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                  {/* Front sunlit notched petals with delicate midrib highlight */}
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <g key={`front_${deg}`} transform={`rotate(${deg})`}>
                      <path
                        d="M 0 0 C -3.8 -3.2, -4.5 -9.8, -1.1 -11.5 L 0 -9.8 L 1.1 -11.5 C 4.5 -9.8, 3.8 -3.2, 0 0 Z"
                        fill={petal}
                      />
                      <ellipse cx="-0.6" cy="-6.6" rx="1.1" ry="3.2" fill="rgba(255,255,255,0.46)" />
                    </g>
                  ))}
                  {/* Raised 3D golden flower center with pollen stipple */}
                  <circle cx="0" cy="0" r="3.4" fill="url(#vineFlowerCore)" />
                  {[[-1.1, -0.9], [1, -1], [0.2, 1.1], [-1, 0.9]].map(([dx, dy], k) => (
                    <circle key={k} cx={dx} cy={dy} r="0.65" fill="rgba(255,250,214,0.88)" />
                  ))}
                </g>
              ) : (
                <g>
                  {/* Closed 3D bud with green sepal cup */}
                  <path
                    d="M -2.6 1 C -3.4 -3.2, -1.2 -7.2, 0 -8.4 C 1.2 -7.2, 3.4 -3.2, 2.6 1 Z"
                    fill={petal}
                    opacity="0.88"
                  />
                  <path
                    d="M -3.1 0.5 Q 0 3.6 3.1 0.5 L 0 -2 Z"
                    fill="#4A8356"
                  />
                  <ellipse cx="-0.7" cy="-4.2" rx="0.7" ry="1.8" fill="rgba(255,255,255,0.45)" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function FocusCard({ id, activeId, onHover, onFocusCard, className = '', children }) {
  const isFocused = activeId === id;
  const isDimmed = Boolean(activeId && activeId !== id);
  const canHoverPointer =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;

  return (
    <div
      data-focus-card={id}
      onPointerEnter={(e) => {
        if (canHoverPointer && e.pointerType === 'mouse') onHover(id);
      }}
      onPointerLeave={(e) => {
        if (canHoverPointer && e.pointerType === 'mouse') {
          onHover((prev) => (prev === id ? null : prev));
        }
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse') onFocusCard(id);
      }}
      className={`transition-all duration-300 ease-out rounded-3xl ${
        isFocused
          ? '-translate-y-0.5 z-20 relative shadow-[0_24px_48px_-16px_rgba(0,0,0,0.38),0_0_0_1px_var(--bloom-accent)]'
          : isDimmed
          ? 'translate-y-0 opacity-[0.94] z-0'
          : 'translate-y-0 opacity-100 z-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function Today() {
  const {
    data,
    addHabit,
    updateHabit,
    deleteHabit,
    addSeedling,
    toggleSeedlingDate,
    promoteSeedling,
    deleteSeedling,
  } = useBloom();
  const [modalOpen, setModalOpen] = useState(false);
  const [plantMode, setPlantMode] = useState('habit'); // 'habit' | 'seedling'
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitTitle, setHabitTitle] = useState('');
  const [habitColor, setHabitColor] = useState('sage');
  const [habitArea, setHabitArea] = useState('Body');
  const [habitProgressLabel, setHabitProgressLabel] = useState('');
  const [confirmDeleteHabit, setConfirmDeleteHabit] = useState(false);
  const [habitFilter, setHabitFilter] = useState('all'); // 'all' | 'todo' | 'done'

  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  const containerRef = useRef(null);

  const activeId = hoveredId || focusedId;

  useEffect(() => {
    const handleOutside = (e) => {
      if (!e.target.closest?.('[data-focus-card]')) {
        setFocusedId(null);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setFocusedId(null);
        setHoveredId(null);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onAndroidBack = (e) => {
      e.preventDefault();
      setModalOpen(false);
    };
    window.addEventListener('bloom:android-back', onAndroidBack);
    return () => window.removeEventListener('bloom:android-back', onAndroidBack);
  }, [modalOpen]);

  const today = getTodayKey();
  const completedToday = data.habits.filter((h) => h.completedDates.includes(today)).length;
  const todoCount = Math.max(0, data.habits.length - completedToday);
  const visibleHabits = data.habits.filter((h) => {
    const done = h.completedDates.includes(today);
    if (habitFilter === 'todo') return !done;
    if (habitFilter === 'done') return done;
    return true;
  });

  const openCreateHabitModal = (mode = 'habit') => {
    setEditingHabit(null);
    setPlantMode(mode);
    setHabitTitle('');
    setHabitColor('sage');
    setHabitArea('Body');
    setHabitProgressLabel('');
    setConfirmDeleteHabit(false);
    setModalOpen(true);
  };

  const openEditHabitModal = (habit) => {
    setEditingHabit(habit);
    setPlantMode('habit');
    setHabitTitle(habit.title || '');
    setHabitColor(habit.color || 'sage');
    setHabitArea(habit.area || 'Body');
    setHabitProgressLabel(habit.progressLabel || '');
    setConfirmDeleteHabit(false);
    setModalOpen(true);
  };

  const handleSaveHabit = (e) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    if (editingHabit) {
      updateHabit(editingHabit.id, {
        title: habitTitle,
        color: habitColor,
        area: habitArea,
        progressLabel: habitProgressLabel || 'Done',
      });
    } else if (plantMode === 'seedling') {
      addSeedling(habitTitle, habitColor, habitArea);
    } else {
      addHabit(habitTitle, habitColor, habitArea, 'daisy', habitProgressLabel || 'Done');
    }
    setHabitTitle('');
    setHabitProgressLabel('');
    setHabitColor('sage');
    setEditingHabit(null);
    setConfirmDeleteHabit(false);
    setModalOpen(false);
  };

  return (
    <div ref={containerRef} className="space-y-4">
      {/* ROW 1 — Dynamic Meadow Hero Banner */}
      <MeadowBanner />

      {/* Compact Work Pulse Bar (only shown for Working Professional accounts) */}
      <WorkPulseWidget />

      {/* Compact Weekly Check-Up & Suggestion Banner */}
      <WeeklyInsightCard compact />

      {/* ROW 2 — Habits (8 cols) + Drink Water & Mood Check-In (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <FocusCard
          id="habits"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-8"
        >
          <section className="bloom-glass-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-medium">
                    Habits
                  </h2>
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-xs mt-0.5">
                    {completedToday} of {data.habits.length} done
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openCreateHabitModal('habit')}
                  aria-label="Plant another habit"
                  title="Plant another habit"
                  style={{
                    backgroundColor: 'var(--bloom-surface-alt)',
                    borderColor: 'var(--bloom-border)',
                  }}
                  className="sm:hidden w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 hover:opacity-85"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <FlowerVineTracker habits={data.habits} today={today} />
                <button
                  type="button"
                  onClick={() => openCreateHabitModal('habit')}
                  aria-label="Plant another habit"
                  title="Plant another habit"
                  style={{
                    backgroundColor: 'var(--bloom-surface-alt)',
                    borderColor: 'var(--bloom-border)',
                  }}
                  className="hidden sm:flex w-9 h-9 rounded-full border items-center justify-center transition-colors cursor-pointer shrink-0 hover:opacity-85"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calm All / To do / Done Filter Pills */}
            {data.habits.length > 0 && (
              <div
                role="tablist"
                aria-label="Filter habits"
                className="flex items-center gap-2 overflow-x-auto pb-0.5"
              >
                {[
                  { id: 'all', label: 'All', count: data.habits.length },
                  { id: 'todo', label: 'To do', count: todoCount },
                  { id: 'done', label: 'Done', count: completedToday },
                ].map((tab) => {
                  const active = habitFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHabitFilter(tab.id)}
                      style={
                        active
                          ? { backgroundColor: 'var(--bloom-accent)', color: '#FFFFFF' }
                          : {
                              backgroundColor: 'var(--bloom-surface-alt)',
                              color: 'var(--bloom-muted)',
                            }
                      }
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                        active ? 'shadow-xs' : 'hover:opacity-85'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10.5px] tabular-nums ${
                          active ? 'text-white/85' : 'opacity-65'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {visibleHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onEdit={openEditHabitModal}
                  onDelete={deleteHabit}
                />
              ))}

              {visibleHabits.length === 0 && data.habits.length > 0 && (
                <div
                  style={{
                    backgroundColor: 'var(--bloom-surface-alt)',
                    borderColor: 'var(--bloom-border)',
                  }}
                  className="col-span-2 sm:col-span-3 md:col-span-4 rounded-2xl border border-dashed py-7 px-4 text-center"
                >
                  <p className="font-serif text-base">
                    {habitFilter === 'todo'
                      ? 'Every habit is in bloom today ✨'
                      : 'Tap any habit to bloom it today'}
                  </p>
                </div>
              )}

              {habitFilter !== 'done' && (
                <button
                  type="button"
                  onClick={() => openCreateHabitModal('habit')}
                  className="min-h-[124px] rounded-2xl border border-dashed border-[#8FB39B]/45 hover:border-[#8FB39B] bg-white/[0.01] hover:bg-white/[0.04] p-3 flex flex-col items-center justify-center gap-1.5 text-[#8B919E] hover:text-[#E5E7EB] transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-white/[0.05] flex items-center justify-center">
                    <Plus className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-medium">Plant another</span>
                </button>
              )}
            </div>

            {/* Seedling Nursery (Low-pressure 3-day habit trials) */}
            <div className="pt-2 border-t border-[#2A2D35]/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sprout className="w-3.5 h-3.5 text-[#7BB38A]" />
                  <span className="text-xs font-semibold text-[#D1D5DB]">
                    Seedling Nursery
                  </span>
                  <span className="text-[11px] text-[#9CA3AF] hidden sm:inline">
                    — gentle 3-day trials before committing
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateHabitModal('seedling')}
                  className="text-[11px] font-semibold text-[#7ED493] hover:underline cursor-pointer"
                >
                  + Try a 3-day seedling
                </button>
              </div>

              {(data.seedlings || []).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(data.seedlings || []).map((seed) => {
                    const checkedToday = (seed.checkedDates || []).includes(today);
                    const daysDone = (seed.checkedDates || []).length;
                    const readyToPromote = daysDone >= 3;
                    const theme = PASTEL_THEMES[seed.color] || PASTEL_THEMES.sage;

                    return (
                      <div
                        key={seed.id}
                        className="rounded-xl bg-[#141518] border border-[#2A2D35] px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSeedlingDate(seed.id, today)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 transition-colors ${
                              checkedToday
                                ? 'bg-[#5B8A68] border-[#5B8A68] text-white'
                                : 'bg-white/[0.04] border-[#343846] text-[#9CA3AF]'
                            }`}
                          >
                            {checkedToday ? (
                              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                            ) : (
                              <Sprout className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#F3F4F6] truncate">
                              {seed.title}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              {[0, 1, 2].map((pip) => (
                                <span
                                  key={pip}
                                  className="w-4 h-1.5 rounded-full transition-colors"
                                  style={{
                                    backgroundColor:
                                      pip < daysDone ? theme.accent : 'rgba(148,163,184,0.22)',
                                  }}
                                />
                              ))}
                              <span className="text-[10px] text-[#9CA3AF] ml-1 tabular-nums">
                                {Math.min(3, daysDone)}/3 days
                              </span>
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          {readyToPromote && (
                            <button
                              type="button"
                              onClick={() => promoteSeedling(seed.id)}
                              className="px-2.5 py-1 rounded-full bg-[#F5C443]/20 border border-[#F5C443]/40 text-[#FDE68A] text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              Promote
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteSeedling(seed.id)}
                            aria-label={`Remove seedling ${seed.title}`}
                            className="w-7 h-7 rounded-lg text-[#9CA3AF] hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </FocusCard>

        <div className="lg:col-span-4 flex flex-col gap-4">
          <FocusCard id="water" activeId={activeId} onHover={setHoveredId} onFocusCard={setFocusedId}>
            <WaterTracker />
          </FocusCard>
          <FocusCard id="mood" activeId={activeId} onHover={setHoveredId} onFocusCard={setFocusedId}>
            <MoodCheckIn />
          </FocusCard>
          <FocusCard id="top3" activeId={activeId} onHover={setHoveredId} onFocusCard={setFocusedId}>
            <TopThreeWidget />
          </FocusCard>
        </div>
      </div>

      {/* Body & Health Quick-Tap Symptom Tracker (full-width so zero bento gaps) */}
      <FocusCard id="health" activeId={activeId} onHover={setHoveredId} onFocusCard={setFocusedId}>
        <HealthLogWidget />
      </FocusCard>

      {/* ROW 3 — Sleep Arc (4 cols) + Today's schedule (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <FocusCard
          id="sleep"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-4 flex flex-col [&>section]:flex-1"
        >
          <SleepTracker />
        </FocusCard>
        <FocusCard
          id="schedule"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-8 flex flex-col [&>section]:flex-1"
        >
          <TodayScheduleWidget />
        </FocusCard>
      </div>

      {/* ROW 4 — Library Bookshelf (full balanced showcase width) */}
      <FocusCard id="library" activeId={activeId} onHover={setHoveredId} onFocusCard={setFocusedId}>
        <LibraryShelfWidget />
      </FocusCard>

      {/* ROW 5 — 3D Companion Forest + Life Balance (6 cols) + Breathe & Consistency Stack (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <FocusCard
            id="forest"
            activeId={activeId}
            onHover={setHoveredId}
            onFocusCard={setFocusedId}
            className="flex flex-col [&>section]:flex-1"
          >
            <ForestWidget />
          </FocusCard>
          <FocusCard
            id="balance"
            activeId={activeId}
            onHover={setHoveredId}
            onFocusCard={setFocusedId}
          >
            <LifeBalanceWidget />
          </FocusCard>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <FocusCard
            id="breathe"
            activeId={activeId}
            onHover={setHoveredId}
            onFocusCard={setFocusedId}
            className="flex flex-col [&>section]:flex-1"
          >
            <BreatheWidget />
          </FocusCard>

          <FocusCard
            id="consistency"
            activeId={activeId}
            onHover={setHoveredId}
            onFocusCard={setFocusedId}
          >
            <ConsistencyHeatmapWidget />
          </FocusCard>
        </div>
      </div>

      {/* "+ Plant another" Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="plant-habit-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 pt-12 sm:pt-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-6 shadow-2xl space-y-4 text-[#F3F4F6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#6F9277]/20 flex items-center justify-center text-[#8EB597]">
                  <Sprout className="w-5 h-5" />
                </span>
                <h3 id="plant-habit-title" className="font-serif text-2xl font-medium">
                  {editingHabit
                    ? 'Edit habit'
                    : plantMode === 'seedling'
                    ? 'Plant a 3-day seedling'
                    : 'Plant another habit'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-xl hover:bg-white/10 flex items-center justify-center text-[#9CA3AF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!editingHabit && (
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#141518] border border-[#2A2D35]">
                <button
                  type="button"
                  onClick={() => setPlantMode('habit')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    plantMode === 'habit'
                      ? 'bg-[#4B8BF5] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  Daily Habit
                </button>
                <button
                  type="button"
                  onClick={() => setPlantMode('seedling')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    plantMode === 'seedling'
                      ? 'bg-[#5B8A68] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  3-Day Seedling
                </button>
              </div>
            )}

            <form onSubmit={handleSaveHabit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  {plantMode === 'seedling' ? 'Gentle 3-day experiment' : 'Habit name'}
                </span>
                <input
                  type="text"
                  autoFocus
                  value={habitTitle}
                  onChange={(e) => setHabitTitle(e.target.value)}
                  placeholder="e.g., 15 min sunlight walk"
                  className="mt-1.5 w-full min-h-[44px] px-3.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#4B8BF5]"
                />
              </label>

              {plantMode !== 'seedling' && (
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Subtitle / target (optional)
                  </span>
                  <input
                    type="text"
                    value={habitProgressLabel}
                    onChange={(e) => setHabitProgressLabel(e.target.value)}
                    placeholder="e.g., 20m / day or Done"
                    className="mt-1.5 w-full min-h-[42px] px-3.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#4B8BF5]"
                  />
                </label>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Life area
                  </span>
                  <select
                    value={habitArea}
                    onChange={(e) => setHabitArea(e.target.value)}
                    className="mt-1.5 w-full min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
                  >
                    <option value="Body">Body</option>
                    <option value="Mind">Mind</option>
                    <option value="Life">Life</option>
                  </select>
                </label>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] block mb-2">
                    Flower tint
                  </span>
                  <div className="flex items-center gap-2 pt-1">
                    {Object.entries(PASTEL_THEMES).map(([key, theme]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setHabitColor(key)}
                        aria-label={`Select ${theme.label} color`}
                        className={`w-7 h-7 rounded-full ${theme.dot} cursor-pointer ${
                          habitColor === key ? 'ring-2 ring-offset-2 ring-offset-[#1B1D22] ring-[#6C9BF5] scale-110' : 'opacity-70'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-[#D1D5DB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingHabit ? 'Save changes' : 'Plant habit'}
                </button>
              </div>

              {editingHabit && (
                <div className="pt-2 border-t border-[#2A2D35]">
                  {confirmDeleteHabit ? (
                    <button
                      type="button"
                      onClick={() => {
                        deleteHabit(editingHabit.id);
                        setModalOpen(false);
                        setEditingHabit(null);
                        setConfirmDeleteHabit(false);
                      }}
                      className="w-full min-h-[42px] rounded-xl bg-[#B45340] hover:bg-[#9E4534] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Confirm delete habit</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteHabit(true)}
                      className="w-full min-h-[42px] rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete habit</span>
                    </button>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
