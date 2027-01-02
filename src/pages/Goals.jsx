import { useState } from 'react';
import {
  BookOpen,
  Check,
  Compass,
  Heart,
  Home,
  Link2,
  Minus,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { PASTEL_THEMES, useBloom } from '../context/BloomContext';
import VisionBoard from './VisionBoard';

const CATEGORY_ICONS = {
  Mind: Sparkles,
  Learning: BookOpen,
  Body: Heart,
  Home: Home,
  Life: Compass,
};

function CircularGoalRing({ percent, color }) {
  const size = 62;
  const stroke = 5.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-[62px] h-[62px] shrink-0 flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#282B34" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span className="absolute text-xs font-bold text-[#F3F4F6] tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

export default function Goals() {
  const {
    data,
    addGoal,
    toggleGoalMilestone,
    adjustGoalCount,
    addGoalMilestone,
    deleteGoal,
  } = useBloom();

  const [viewMode, setViewMode] = useState('goals'); // 'goals' | 'board'
  const [showNew, setShowNew] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('Mind');
  const [color, setColor] = useState('sage');
  const [dueDate, setDueDate] = useState('Dec 31');
  const [targetCount, setTargetCount] = useState(20);
  const [unit, setUnit] = useState('sessions');
  const [milestonesText, setMilestonesText] = useState('');
  const [newMilestoneInputs, setNewMilestoneInputs] = useState({});

  const achievedCount = data.goals.filter((g) => (g.progress || 0) >= 100).length;
  const activeCount = data.goals.length - achievedCount;

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const milestones = milestonesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    addGoal({
      title,
      subtitle,
      category,
      color,
      dueDate,
      targetCount,
      unit,
      milestones,
    });
    setTitle('');
    setSubtitle('');
    setMilestonesText('');
    setShowNew(false);
  };

  const handleAddInlineMilestone = (e, goalId) => {
    e.preventDefault();
    const text = newMilestoneInputs[goalId] || '';
    if (!text.trim()) return;
    addGoalMilestone(goalId, text);
    setNewMilestoneInputs((prev) => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight">
            Where you&apos;re headed
          </h1>
          <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
            {activeCount} active, {achievedCount} achieved
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {/* Segmented Toggle: Goals / 2027 board */}
          <div
            role="tablist"
            className="inline-flex rounded-full bg-[#1B1D22] border border-[#2A2D35] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'goals'}
              onClick={() => setViewMode('goals')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'goals'
                  ? 'shadow-xs'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
              style={
                viewMode === 'goals'
                  ? { backgroundColor: '#FFFFFF', color: '#141518' }
                  : undefined
              }
            >
              Goals
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'board'}
              onClick={() => setViewMode('board')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'board'
                  ? 'shadow-xs'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
              style={
                viewMode === 'board'
                  ? { backgroundColor: '#FFFFFF', color: '#141518' }
                  : undefined
              }
            >
              2027 board
            </button>
          </div>

          {viewMode === 'goals' && (
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              className="min-h-[38px] px-4 rounded-full bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-[0_6px_18px_-6px_rgba(75,139,245,0.6)] transition-colors cursor-pointer"
            >
              {showNew ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{showNew ? 'Cancel' : 'Goal'}</span>
            </button>
          )}
        </div>
      </header>

      {viewMode === 'board' ? (
        <VisionBoard />
      ) : (
        <>
          {/* Create Goal Form */}
          {showNew && (
            <form
              onSubmit={handleCreateGoal}
              className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-4 text-[#F3F4F6]"
            >
              <h2 className="font-serif text-xl font-medium">New Goal</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Goal title (e.g., 100 mindful mornings)"
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#4B8BF5]"
                />
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Short intention subtitle..."
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#4B8BF5]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
                >
                  {['Mind', 'Body', 'Learning', 'Home', 'Life'].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder="Due (e.g., Dec 31)"
                  className="min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
                />
                <input
                  type="number"
                  min={1}
                  value={targetCount}
                  onChange={(e) => setTargetCount(e.target.value)}
                  placeholder="Target count"
                  className="min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
                />
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="Unit (sessions)"
                  className="min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
                />
              </div>

              <textarea
                rows={2}
                value={milestonesText}
                onChange={(e) => setMilestonesText(e.target.value)}
                placeholder="Optional milestones (one per line)..."
                className="w-full p-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {Object.entries(PASTEL_THEMES).map(([key, t]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setColor(key)}
                      className={`w-7 h-7 rounded-full ${t.dot} cursor-pointer ${
                        color === key ? 'ring-2 ring-offset-2 ring-offset-[#1B1D22] ring-white scale-110' : 'opacity-70'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-full bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-sm font-semibold cursor-pointer"
                >
                  Create Goal
                </button>
              </div>
            </form>
          )}

          {/* 2-Column Dark Goal Cards */}
          {data.goals.length === 0 ? (
            <div className="rounded-2xl bg-[#1B1D22] border border-dashed border-[#2E323D] p-10 text-center">
              <Target className="w-7 h-7 mx-auto mb-2 text-[#6C9BF5]" />
              <p className="font-serif text-xl">No goals added yet</p>
              <p className="text-sm text-[#9CA3AF] mt-1">
                Click + Goal above to set your next milestone.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.goals.map((goal) => {
                const theme = PASTEL_THEMES[goal.color] || PASTEL_THEMES.sage;
                const CatIcon = CATEGORY_ICONS[goal.category] || Target;
                const linkedHabit = goal.linkedHabitId
                  ? data.habits.find((h) => h.id === goal.linkedHabitId)
                  : null;

                const pct =
                  typeof goal.progress === 'number'
                    ? goal.progress
                    : goal.targetCount
                    ? Math.round(((goal.currentCount || 0) / goal.targetCount) * 100)
                    : 0;

                return (
                  <article
                    key={goal.id}
                    className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom flex flex-col justify-between gap-4 text-[#F3F4F6]"
                  >
                    <div className="space-y-3">
                      {/* Top bar: category icon + due date + delete */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${theme.accent}22`, color: theme.accent }}
                          >
                            <CatIcon className="w-3.5 h-3.5" />
                          </span>
                          <span className="text-xs font-medium text-[#9CA3AF]">
                            {goal.category} · Due {goal.dueDate || 'Dec 31'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteGoal(goal.id)}
                          aria-label={`Delete goal ${goal.title}`}
                          className="w-8 h-8 rounded-lg text-[#6B7280] hover:text-red-300 hover:bg-white/5 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Title + Italic Subtitle + Right-side Circular SVG Progress Ring */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB] leading-snug">
                            {goal.title}
                          </h2>
                          {goal.subtitle && (
                            <p className="text-xs sm:text-sm italic text-[#9CA3AF] mt-1 leading-relaxed">
                              {goal.subtitle}
                            </p>
                          )}
                        </div>

                        <CircularGoalRing percent={pct} color={theme.accent} />
                      </div>

                      {/* Linear Progress Bar with - / + Buttons */}
                      <div className="rounded-xl bg-[#141518] border border-[#262932] p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#D1D5DB] tabular-nums">
                            {goal.currentCount ?? 0} {goal.unit || 'sessions'} of{' '}
                            {goal.targetCount ?? 10} {goal.unit || 'sessions'}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => adjustGoalCount(goal.id, -1)}
                              aria-label={`Decrement ${goal.title}`}
                              className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/12 text-[#D1D5DB] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustGoalCount(goal.id, 1)}
                              aria-label={`Increment ${goal.title}`}
                              className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/12 text-[#D1D5DB] flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="h-1.5 rounded-full bg-[#242731] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, pct)}%`, backgroundColor: theme.accent }}
                          />
                        </div>
                      </div>

                      {/* Checklist Milestones */}
                      {goal.milestones && goal.milestones.length > 0 && (
                        <ul className="space-y-1.5">
                          {goal.milestones.map((ms) => (
                            <li key={ms.id}>
                              <button
                                type="button"
                                onClick={() => toggleGoalMilestone(goal.id, ms.id)}
                                className="w-full rounded-xl bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.05] px-3 py-2 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                              >
                                <span
                                  style={
                                    ms.done
                                      ? { backgroundColor: theme.accent, borderColor: theme.accent }
                                      : undefined
                                  }
                                  className={`w-4 h-4 rounded-md flex items-center justify-center border shrink-0 ${
                                    ms.done ? 'text-[#141518]' : 'border-[#454A58]'
                                  }`}
                                >
                                  {ms.done && <Check className="w-3 h-3" strokeWidth={3} />}
                                </span>
                                <span
                                  className={`text-xs leading-snug ${
                                    ms.done ? 'line-through text-[#6B7280]' : 'text-[#E5E7EB]'
                                  }`}
                                >
                                  {ms.text}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Footer: Auto-counting habit link + inline add milestone */}
                    <div className="space-y-2.5 pt-1 border-t border-[#262932]">
                      {linkedHabit && (
                        <p className="text-[11px] font-medium text-[#8FB4FA] flex items-center gap-1.5">
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Counting {linkedHabit.title} automatically</span>
                        </p>
                      )}

                      <form
                        onSubmit={(e) => handleAddInlineMilestone(e, goal.id)}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={newMilestoneInputs[goal.id] || ''}
                          onChange={(e) =>
                            setNewMilestoneInputs((prev) => ({
                              ...prev,
                              [goal.id]: e.target.value,
                            }))
                          }
                          placeholder="Add milestone..."
                          className="flex-1 min-h-[36px] px-3 rounded-xl bg-[#141518] border border-[#262932] text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label="Add milestone"
                          className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/12 text-[#D1D5DB] flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
