import { useMemo } from 'react';
import { Check, Sparkles, SunDim } from 'lucide-react';
import {
  getTodayKey,
  getWeekStartKey,
  PASTEL_THEMES,
  shiftDateKey,
  useBloom,
} from '../context/BloomContext';
import WeeklyInsightCard from '../components/widgets/WeeklyInsightCard';

const RESET_RITUALS = [
  { key: 'tidySpace', label: 'Clear desk & refresh living space' },
  { key: 'reviewCalendar', label: 'Glance at next week’s schedule' },
  { key: 'freshSheets', label: 'Fresh bedding & cozy laundry reset' },
  { key: 'planMeals', label: 'Plan a couple of nourishing meals' },
];

export default function SundayReset() {
  const { data, saveSundayReset } = useBloom();
  const today = getTodayKey();
  const weekStart = getWeekStartKey(today);

  const weekKeys = useMemo(
    () => Array.from({ length: 7 }, (_, i) => shiftDateKey(weekStart, i)),
    [weekStart]
  );

  const habitStats = useMemo(() => {
    const weekSet = new Set(weekKeys);
    const items = data.habits.map((habit) => {
      const count = habit.completedDates.filter((d) => weekSet.has(d)).length;
      const pct = Math.round((count / 7) * 100);
      return { habit, count, pct };
    });

    const totalPossible = data.habits.length * 7;
    const totalCompleted = items.reduce((sum, item) => sum + item.count, 0);
    const overallPct =
      totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

    return { items, totalCompleted, totalPossible, overallPct };
  }, [data.habits, weekKeys]);

  const resetEntry = data.sundayResets?.[weekStart] || {
    proudOf: '',
    letGo: '',
    nextWeekFocus: '',
    rituals: {},
  };

  // Weekly progress ring SVG
  const size = 148;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (habitStats.overallPct / 100) * circumference;

  const toggleRitual = (key) => {
    saveSundayReset(weekStart, {
      rituals: {
        ...(resetEntry.rituals || {}),
        [key]: !resetEntry.rituals?.[key],
      },
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#85796B] font-medium">
            Sunday Reset · Week of {weekStart}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#2F2A25] mt-1">
            Close the week gently
          </h1>
        </div>
        <span className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FDF6E3] border border-[#F2E4C2] text-xs font-medium text-[#6B5423]">
          <SunDim className="w-4 h-4 text-[#C99B3B]" />
          <span>Auto-saved as you reflect</span>
        </span>
      </header>

      {/* Weekly Overall Check-Up & Suggestions (Sleep + Mood + Water + Habits + Health) */}
      <WeeklyInsightCard />

      {/* Weekly Progress Ring + Habit Breakdown Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-5 rounded-3xl bg-[#EEF3EC] border border-[#DCE6D8] p-6 shadow-bloom flex flex-col items-center justify-center text-center gap-4">
          <div className="relative w-[148px] h-[148px] flex items-center justify-center">
            <svg width={size} height={size} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#DCE6D8"
                strokeWidth={stroke}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#638A6C"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-serif text-3xl font-medium text-[#2A3A2E] tabular-nums">
                {habitStats.overallPct}%
              </span>
              <span className="text-[11px] font-medium text-[#5A6E5E]">weekly rhythm</span>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-medium text-[#2A3A2E]">
              {habitStats.totalCompleted} check-ins this week
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6E5E] mt-1 max-w-xs">
              Progress isn&apos;t perfection — celebrate every single day you showed up for yourself.
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-4">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F2A25]">
            Habit Breakdown (7 Days)
          </h2>

          {habitStats.items.length === 0 ? (
            <p className="rounded-2xl bg-[#FAF8F5] border border-dashed border-[#E4DDD2] p-6 text-center text-sm text-[#85796B]">
              Plant daily habits on the Today tab to see your weekly breakdown here.
            </p>
          ) : (
            <div className="space-y-3">
              {habitStats.items.map(({ habit, count, pct }) => {
                const theme = PASTEL_THEMES[habit.color] || PASTEL_THEMES.sage;
                return (
                  <div key={habit.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#2F2A25]">{habit.title}</span>
                      <span className="text-[#6E6357] font-semibold tabular-nums">
                        {count} / 7 days
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F3EFE8] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: theme.accent,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Gentle Reflection Prompts + Sunday Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 rounded-3xl bg-[#F9EFEA] border border-[#EEDBD2] p-5 sm:p-6 shadow-bloom space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#B8745E]" />
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#3D2C26]">
              Weekly Reflection
            </h2>
          </div>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#826357]">
              What felt nourishing or worth celebrating this week?
            </span>
            <textarea
              rows={2}
              value={resetEntry.proudOf || ''}
              onChange={(e) => saveSundayReset(weekStart, { proudOf: e.target.value })}
              placeholder="Write one or two warm thoughts..."
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1.5 w-full p-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#D9B6A8]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#826357]">
              What can you gently set down before Monday?
            </span>
            <textarea
              rows={2}
              value={resetEntry.letGo || ''}
              onChange={(e) => saveSundayReset(weekStart, { letGo: e.target.value })}
              placeholder="Release lingering tension or unfinished pressure..."
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1.5 w-full p-3.5 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#D9B6A8]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#826357]">
              One gentle focus for next week
            </span>
            <input
              type="text"
              value={resetEntry.nextWeekFocus || ''}
              onChange={(e) => saveSundayReset(weekStart, { nextWeekFocus: e.target.value })}
              placeholder="e.g., Protect 20 minutes of reading before sleep"
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1.5 w-full min-h-[46px] px-4 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#D9B6A8]"
            />
          </label>
        </section>

        <section className="lg:col-span-5 rounded-3xl bg-[#F3EFF8] border border-[#E4DCF0] p-5 sm:p-6 shadow-bloom space-y-3.5">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2F283B]">
            Reset Rituals
          </h2>
          <p className="text-xs sm:text-sm text-[#6B5B85]">
            Slow cues to welcome a calm week ahead
          </p>

          <ul className="space-y-2.5 pt-1">
            {RESET_RITUALS.map((ritual) => {
              const checked = Boolean(resetEntry.rituals?.[ritual.key]);
              return (
                <li key={ritual.key}>
                  <button
                    type="button"
                    onClick={() => toggleRitual(ritual.key)}
                    className="w-full min-h-[48px] rounded-2xl bg-white/85 hover:bg-white border border-[#E5DDF2] px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer"
                  >
                    <span
                      className={`w-6 h-6 min-w-[24px] rounded-lg flex items-center justify-center border transition-colors ${
                        checked
                          ? 'bg-[#8E77B2] border-[#8E77B2] text-white'
                          : 'bg-[#FAF8F5] border-[#CFC5B7]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                    </span>
                    <span
                      className={`text-sm ${
                        checked ? 'line-through text-[#8B7DA3]' : 'text-[#2F283B] font-medium'
                      }`}
                    >
                      {ritual.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
