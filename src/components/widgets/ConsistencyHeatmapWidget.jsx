import { useMemo } from 'react';
import { getTodayKey, shiftDateKey, useBloom } from '../../context/BloomContext';

const WEEKS = 37;
const DAYS_PER_WEEK = 7;

export default function ConsistencyHeatmapWidget() {
  const { data, forestStats } = useBloom();
  const today = getTodayKey();

  const columns = useMemo(() => {
    const countsByDate = {};
    for (const habit of data.habits) {
      for (const d of habit.completedDates || []) {
        countsByDate[d] = (countsByDate[d] || 0) + 1;
      }
    }

    const totalDays = WEEKS * DAYS_PER_WEEK;
    const cols = [];
    for (let w = 0; w < WEEKS; w += 1) {
      const cells = [];
      for (let r = 0; r < DAYS_PER_WEEK; r += 1) {
        const offsetFromEnd = totalDays - 1 - (w * DAYS_PER_WEEK + r);
        const dateKey = shiftDateKey(today, -offsetFromEnd);
        const count = countsByDate[dateKey] || 0;
        cells.push({ dateKey, count });
      }
      cols.push(cells);
    }
    return cols;
  }, [data.habits, today]);

  const maxHabits = Math.max(1, data.habits.length);

  const getCellColor = (count) => {
    if (count <= 0) return 'bg-[#22252E]';
    const ratio = count / maxHabits;
    if (ratio < 0.25) return 'bg-[#394A78]';
    if (ratio < 0.5) return 'bg-[#4E69B5]';
    if (ratio < 0.75) return 'bg-[#6C8EF5] shadow-[0_0_6px_rgba(108,142,245,0.45)]';
    return 'bg-[#8FAFFF] shadow-[0_0_8px_rgba(143,175,255,0.65)]';
  };

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-3 text-[#F3F4F6]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-serif text-lg sm:text-xl font-medium text-[#F9FAFB]">
            Consistency, last 37 weeks
          </h2>
          <span className="text-xs text-[#9CA3AF]">
            {forestStats.totalCheckIns} completions
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-[#9CA3AF]">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#22252E]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#394A78]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#4E69B5]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#6C8EF5]" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#8FAFFF]" />
          <span>More</span>
        </div>
      </div>

      {/* 37-week x 7-day dark grid heatmap */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-[3.5px] min-w-full justify-between">
          {columns.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-[3.5px]">
              {week.map((cell) => (
                <div
                  key={cell.dateKey}
                  title={`${cell.dateKey}: ${cell.count} habits`}
                  className={`w-[11px] h-[11px] sm:w-[12.5px] sm:h-[12.5px] rounded-[3px] transition-colors ${getCellColor(
                    cell.count
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
