import { useEffect, useRef, useState } from 'react';
import { Plus, Sprout, Trash2, X } from 'lucide-react';
import { getTodayKey, PASTEL_THEMES, useBloom } from '../context/BloomContext';
import MeadowBanner from '../components/widgets/MeadowBanner';
import HabitCard from '../components/widgets/HabitCard';
import WaterTracker from '../components/widgets/WaterTracker';
import MoodCheckIn from '../components/widgets/MoodCheckIn';
import TopThreeWidget from '../components/widgets/TopThreeWidget';
import TodayScheduleWidget from '../components/widgets/TodayScheduleWidget';
import LibraryShelfWidget from '../components/widgets/LibraryShelfWidget';
import SleepTracker from '../components/widgets/SleepTracker';
import ForestWidget from '../components/widgets/ForestWidget';
import BreatheWidget from '../components/widgets/BreatheWidget';
import ConsistencyHeatmapWidget from '../components/widgets/ConsistencyHeatmapWidget';

function FlowerVineTracker({ habits, today }) {
  if (habits.length === 0) return null;
  return (
    <div
      className="hidden sm:flex items-center gap-0 relative px-2 py-1"
      aria-label="Flower vine progress tracker"
    >
      <div className="relative flex items-center gap-1.5">
        <div
          aria-hidden="true"
          className="absolute left-1.5 right-1.5 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#8FB39B]"
        />
        {habits.map((habit) => {
          const done = habit.completedDates.includes(today);
          const theme = PASTEL_THEMES[habit.color] || PASTEL_THEMES.sage;
          const petal = theme.petal || '#F2A3B2';
          return (
            <div
              key={habit.id}
              title={`${habit.title}: ${done ? 'Bloomed' : 'Pending'}`}
              className="relative z-10 flex items-center justify-center w-4 h-4"
            >
              {done ? (
                <svg
                  viewBox="0 0 16 16"
                  className="w-4 h-4 animate-bloom-pop"
                  aria-hidden="true"
                >
                  {[0, 72, 144, 216, 288].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="8"
                      cy="4.3"
                      rx="2"
                      ry="3.1"
                      fill={petal}
                      transform={`rotate(${deg} 8 8)`}
                    />
                  ))}
                  <circle cx="8" cy="8" r="2.2" fill="#F6CE62" />
                </svg>
              ) : (
                <span
                  className="w-2 h-2 rounded-full border-[1.5px] border-[#8FB39B]"
                  style={{ backgroundColor: 'var(--bloom-surface)' }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FocusCard({ id, activeId, onHover, onFocusCard, className = '', children }) {
  const isFocused = activeId === id;
  const isDimmed = Boolean(activeId && activeId !== id);

  return (
    <div
      data-focus-card={id}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover((prev) => (prev === id ? null : prev))}
      onPointerDown={() => onFocusCard(id)}
      className={`transition-all duration-300 ease-out rounded-2xl ${
        isFocused
          ? 'scale-[1.015] sm:scale-[1.03] z-20 relative shadow-[0_20px_44px_-12px_rgba(0,0,0,0.48),0_0_24px_-8px_var(--bloom-accent)]'
          : isDimmed
          ? 'scale-100 opacity-90 z-0'
          : 'scale-100 opacity-100 z-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function Today() {
  const { data, addHabit, updateHabit, deleteHabit } = useBloom();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitTitle, setHabitTitle] = useState('');
  const [habitColor, setHabitColor] = useState('sage');
  const [habitArea, setHabitArea] = useState('Body');
  const [habitProgressLabel, setHabitProgressLabel] = useState('');
  const [confirmDeleteHabit, setConfirmDeleteHabit] = useState(false);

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

  const today = getTodayKey();
  const completedToday = data.habits.filter((h) => h.completedDates.includes(today)).length;

  const openCreateHabitModal = () => {
    setEditingHabit(null);
    setHabitTitle('');
    setHabitColor('sage');
    setHabitArea('Body');
    setHabitProgressLabel('');
    setConfirmDeleteHabit(false);
    setModalOpen(true);
  };

  const openEditHabitModal = (habit) => {
    setEditingHabit(habit);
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

      {/* ROW 2 — Habits (8 cols) + Drink Water & Mood Check-In (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <FocusCard
          id="habits"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-8"
        >
          <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-4 text-[#F3F4F6]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB]">
                  Habits
                </h2>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  {completedToday} of {data.habits.length} done
                </p>
              </div>

              <div className="flex items-center gap-3">
                <FlowerVineTracker habits={data.habits} today={today} />
                <button
                  type="button"
                  onClick={openCreateHabitModal}
                  aria-label="Plant another habit"
                  title="Plant another habit"
                  className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/12 border border-[#2E323D] text-[#E5E7EB] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {data.habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onEdit={openEditHabitModal}
                  onDelete={deleteHabit}
                />
              ))}

              <button
                type="button"
                onClick={openCreateHabitModal}
                className="min-h-[124px] rounded-2xl border border-dashed border-[#8FB39B]/45 hover:border-[#8FB39B] bg-white/[0.01] hover:bg-white/[0.04] p-3 flex flex-col items-center justify-center gap-1.5 text-[#8B919E] hover:text-[#E5E7EB] transition-all cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full bg-white/[0.05] flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </span>
                <span className="text-xs font-medium">Plant another</span>
              </button>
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
        </div>
      </div>

      {/* ROW 3 — Top 3 today (4 cols) + Today's schedule (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <FocusCard
          id="top3"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-4 flex flex-col [&>section]:flex-1"
        >
          <TopThreeWidget />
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

      {/* ROW 4 — Library Bookshelf (8 cols) + Sleep Arc (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <FocusCard
          id="library"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-8 flex flex-col [&>section]:flex-1"
        >
          <LibraryShelfWidget />
        </FocusCard>
        <FocusCard
          id="sleep"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-4 flex flex-col [&>section]:flex-1"
        >
          <SleepTracker />
        </FocusCard>
      </div>

      {/* ROW 5 — Forest Tall Card (6 cols) + Breathe & Consistency Stack (6 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <FocusCard
          id="forest"
          activeId={activeId}
          onHover={setHoveredId}
          onFocusCard={setFocusedId}
          className="lg:col-span-6 flex flex-col [&>section]:flex-1"
        >
          <ForestWidget />
        </FocusCard>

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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-6 shadow-2xl space-y-4 text-[#F3F4F6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#6F9277]/20 flex items-center justify-center text-[#8EB597]">
                  <Sprout className="w-5 h-5" />
                </span>
                <h3 id="plant-habit-title" className="font-serif text-2xl font-medium">
                  {editingHabit ? 'Edit habit' : 'Plant another habit'}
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

            <form onSubmit={handleSaveHabit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Habit name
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
