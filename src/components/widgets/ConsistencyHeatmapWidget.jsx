import { useEffect, useMemo, useRef } from 'react';
import { getTodayKey, shiftDateKey, useBloom } from '../../context/BloomContext';

const WEEKS = 37;
const DAYS_PER_WEEK = 7;

export default function ConsistencyHeatmapWidget() {
  const { data } = useBloom();
  const today = getTodayKey();
  const scrollerRef = useRef(null);

  const { columns, totalActions, todayActions, maxDailyScale } = useMemo(() => {
    const countsByDate = {};
    const bump = (dateKey, amount = 1) => {
      if (!dateKey) return;
      countsByDate[dateKey] = (countsByDate[dateKey] || 0) + amount;
    };

    // 1. Completed habits (primary consistency signal)
    let hasWaterHabit = false;
    for (const habit of data.habits || []) {
      const lower = (habit.title || '').toLowerCase();
      if (lower.includes('water') || lower.includes('hydrat')) {
        hasWaterHabit = true;
      }
      for (const d of habit.completedDates || []) {
        bump(d, 1);
      }
    }

    // 1b. Active 3-day seedlings
    for (const seed of data.seedlings || []) {
      for (const d of seed.checkedDates || []) {
        bump(d, 1);
      }
    }

    // 2. Hydration days (counts directly when no Drink Water habit already scored that day)
    const waterGoal = data.profile?.dailyWaterGoal || 8;
    for (const [d, glasses] of Object.entries(data.waterByDate || {})) {
      if (glasses > 0 && (!hasWaterHabit || glasses < waterGoal)) {
        bump(d, 1);
      }
    }

    // 3. Mood check-ins
    for (const [d, entry] of Object.entries(data.moodByDate || {})) {
      if (entry && entry.mood) {
        bump(d, 1);
      }
    }

    // 4. Sleep logs
    for (const [d, hrs] of Object.entries(data.sleepByDate || {})) {
      if (typeof hrs === 'number' && hrs > 0) {
        bump(d, 1);
      }
    }

    // 5. Completed Top 3 daily priorities
    for (const [d, items] of Object.entries(data.topThreeByDate || {})) {
      const done = (items || []).filter((item) => item.completed).length;
      if (done > 0) bump(d, done);
    }

    // 6. Journal entries & completed tasks
    for (const entry of data.journalEntries || []) {
      if (entry?.date) bump(entry.date, 1);
    }
    for (const task of data.tasks || []) {
      if (task?.completed && task?.dueDate) bump(task.dueDate, 1);
    }

    const totalDays = WEEKS * DAYS_PER_WEEK;
    const cols = [];
    let windowTotal = 0;
    for (let w = 0; w < WEEKS; w += 1) {
      const cells = [];
      for (let r = 0; r < DAYS_PER_WEEK; r += 1) {
        const offsetFromEnd = totalDays - 1 - (w * DAYS_PER_WEEK + r);
        const dateKey = shiftDateKey(today, -offsetFromEnd);
        const count = countsByDate[dateKey] || 0;
        windowTotal += count;
        cells.push({ dateKey, count });
      }
      cols.push(cells);
    }

    const scaleBase = Math.max(4, (data.habits?.length || 0) + 3);
    return {
      columns: cols,
      totalActions: windowTotal,
      todayActions: countsByDate[today] || 0,
      maxDailyScale: scaleBase,
    };
  }, [
    data.habits,
    data.seedlings,
    data.waterByDate,
    data.moodByDate,
    data.sleepByDate,
    data.topThreeByDate,
    data.journalEntries,
    data.tasks,
    data.profile?.dailyWaterGoal,
    today,
  ]);

  // Keep the most recent weeks & Today's column visible on mobile screens automatically
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
  }, [todayActions, totalActions]);

  const getCellColor = (count) => {
    if (count <= 0) return 'bg-[#22252E]';
    const ratio = count / maxDailyScale;
    if (count === 1 && ratio < 0.25) return 'bg-[#435891]';
    if (ratio < 0.3) return 'bg-[#4E69B5]';
    if (ratio < 0.55) return 'bg-[#6382E0]';
    if (ratio < 0.8) return 'bg-[#7396F8] shadow-[0_0_6px_rgba(108,142,245,0.45)]';
    return 'bg-[#8FAFFF] shadow-[0_0_8px_rgba(143,175,255,0.65)]';
  };

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-3 text-[#F3F4F6]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h2 className="font-serif text-lg sm:text-xl font-medium text-[#F9FAFB]">
            Consistency, last 37 weeks
          </h2>
          <span className="text-xs text-[#9CA3AF]">
            <strong className="text-[#8FAFFF] font-semibold tabular-nums">
              {todayActions} today
            </strong>{' '}
            · {totalActions} total
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-[#9CA3AF]">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#22252E]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#435891]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#4E69B5]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#7396F8]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#8FAFFF]" />
          <span>More</span>
        </div>
      </div>

      {/* 37-week x 7-day heatmap (auto-scrolled to Today on mobile) */}
      <div ref={scrollerRef} className="overflow-x-auto pb-1">
        <div className="inline-flex gap-[3.5px] min-w-full justify-between">
          {columns.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[3.5px]">
              {week.map((cell) => {
                const isToday = cell.dateKey === today;
                return (
                  <div
                    key={cell.dateKey}
                    title={`${cell.dateKey}${isToday ? ' (Today)' : ''}: ${cell.count} check-ins`}
                    className={`w-[11px] h-[11px] sm:w-[12.5px] sm:h-[12.5px] rounded-[3px] transition-colors ${getCellColor(
                      cell.count
                    )} ${isToday ? 'ring-1.5 ring-[#93C5FD] ring-offset-1 ring-offset-[#1B1D22]' : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
