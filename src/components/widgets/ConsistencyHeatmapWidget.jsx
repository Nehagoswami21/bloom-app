import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDateKey, getTodayKey, shiftDateKey, useBloom } from '../../context/BloomContext';
import { buildDailyActivityMap, getWindowConsistency } from '../../utils/consistencyStats';

const isHealthRestDay = (healthByDate, dateKey) =>
  Array.isArray(healthByDate?.[dateKey]?.symptoms) && healthByDate[dateKey].symptoms.length > 0;

const WEEKS = 37;
const DAYS_PER_WEEK = 7;

export default function ConsistencyHeatmapWidget() {
  const { data, openDayMemory } = useBloom();
  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  const [view, setView] = useState('month'); // 'week' | 'month' | 'year'
  const scrollerRef = useRef(null);

  const countsByDate = useMemo(() => buildDailyActivityMap(data), [data]);

  const weeklyStats = useMemo(
    () => getWindowConsistency(data, countsByDate, today, 7),
    [data, countsByDate, today]
  );

  const monthlyStats = useMemo(
    () => getWindowConsistency(data, countsByDate, today, 30),
    [data, countsByDate, today]
  );

  // Weekly 7-day breakdown (oldest -> today)
  const weekDays = useMemo(() => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const maxScale = Math.max(3, (data.habits?.length || 0) + 2);
    return Array.from({ length: 7 }, (_, i) => {
      const dateKey = shiftDateKey(today, -(6 - i));
      const [y, m, d] = dateKey.split('-').map(Number);
      const count = countsByDate[dateKey] || 0;
      const pct = count === 0 ? 8 : Math.min(100, Math.max(22, Math.round((count / maxScale) * 100)));
      return {
        dateKey,
        label: names[new Date(y, m - 1, d).getDay()],
        dayNum: d,
        count,
        pct,
        isToday: dateKey === today,
        isRestDay: isHealthRestDay(data.healthByDate, dateKey),
      };
    });
  }, [countsByDate, data.habits?.length, data.healthByDate, today]);

  // Monthly calendar grid (current calendar month)
  const monthCalendar = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthLabel = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysCount; d += 1) {
      const key = formatDateKey(new Date(year, month, d));
      cells.push({
        day: d,
        key,
        count: countsByDate[key] || 0,
        isToday: key === today,
        isFuture: key > today,
        isRestDay: isHealthRestDay(data.healthByDate, key),
      });
    }
    return { monthLabel, cells };
  }, [countsByDate, data.healthByDate, today]);

  // 37-week heatmap columns
  const { columns, totalYearActions } = useMemo(() => {
    const totalDays = WEEKS * DAYS_PER_WEEK;
    const cols = [];
    let sum = 0;
    for (let w = 0; w < WEEKS; w += 1) {
      const cells = [];
      for (let r = 0; r < DAYS_PER_WEEK; r += 1) {
        const offsetFromEnd = totalDays - 1 - (w * DAYS_PER_WEEK + r);
        const dateKey = shiftDateKey(today, -offsetFromEnd);
        const count = countsByDate[dateKey] || 0;
        sum += count;
        cells.push({ dateKey, count });
      }
      cols.push(cells);
    }
    return { columns: cols, totalYearActions: sum };
  }, [countsByDate, today]);

  const maxDailyScale = Math.max(4, (data.habits?.length || 0) + 3);
  const todayActions = countsByDate[today] || 0;

  useEffect(() => {
    if (view !== 'year') return;
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
  }, [view, todayActions, totalYearActions]);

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
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-3.5 text-[#F3F4F6]">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#F9FAFB]">
              Consistency
            </h2>
            <span className="text-xs text-[#9CA3AF]">
              <strong className="text-[#8FAFFF] font-semibold tabular-nums">
                {todayActions} today
              </strong>
              {' · '}
              {view === 'week'
                ? `${weeklyStats.pct}% this week`
                : view === 'month'
                ? `${monthlyStats.pct}% (${monthlyStats.activeDays}/30d)`
                : `${totalYearActions} in 37 wks`}
            </span>
          </div>
        </div>

        {/* Week / Month / 37w View Switcher */}
        <div className="inline-flex items-center rounded-xl bg-[#141518] border border-[#2A2D35] p-0.5">
          {[
            { id: 'week', label: 'Week' },
            { id: 'month', label: 'Month' },
            { id: 'year', label: '37w' },
          ].map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4B8BF5] text-white'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: Weekly 7-Day Rhythm Bars */}
      {view === 'week' && (
        <div className="grid grid-cols-7 gap-2 pt-1">
          {weekDays.map((day) => (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => openDayMemory(day.dateKey)}
              title={`${day.dateKey}: ${day.count} check-ins${day.isRestDay ? ' · Rest day' : ''} (tap to revisit)`}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div className="w-full h-24 rounded-xl bg-[#141518] border border-[#262932] group-hover:border-[#4B8BF5]/50 p-1 flex items-end overflow-hidden transition-colors">
                <div
                  className={`w-full rounded-lg transition-all duration-500 ${
                    day.count === 0
                      ? 'bg-[#252934]'
                      : day.isRestDay
                      ? 'bg-gradient-to-t from-[#C77D8E] to-[#F2B1C0]'
                      : day.isToday
                      ? 'bg-gradient-to-t from-[#4B8BF5] to-[#8FAFFF]'
                      : 'bg-[#5A7BE0]'
                  }`}
                  style={{ height: `${day.pct}%` }}
                />
              </div>
              <div className="text-center leading-tight">
                <span
                  className={`block text-[10px] font-semibold ${
                    day.isToday ? 'text-[#8FAFFF]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {day.label}
                </span>
                <span className="text-[10px] text-[#6B7280] tabular-nums">{day.count}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* VIEW 2: Monthly Calendar Consistency Grid */}
      {view === 'month' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
            <span className="font-medium">{monthCalendar.monthLabel} · tap any day</span>
            <button
              type="button"
              onClick={() => openDayMemory(yesterday)}
              className="text-[#8FAFFF] hover:underline font-semibold cursor-pointer"
            >
              See yesterday
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="text-center text-[10px] font-semibold text-[#6B7280]">
                {d}
              </div>
            ))}
            {monthCalendar.cells.map((cell, idx) => {
              if (!cell) return <div key={`m_empty_${idx}`} className="h-7" />;
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={cell.isFuture}
                  onClick={() => !cell.isFuture && openDayMemory(cell.key)}
                  title={`${cell.key}: ${cell.count} check-ins${cell.isRestDay ? ' · Rest day' : ''}${cell.isFuture ? '' : ' (tap to view)'}`}
                  className={`relative h-7 rounded-lg flex items-center justify-center text-[11px] font-semibold transition-all ${
                    cell.isFuture
                      ? 'bg-[#141518]/50 text-[#6B7280]/50 cursor-default'
                      : `cursor-pointer hover:scale-105 ${
                          cell.isRestDay
                            ? 'bg-[#C77D8E]/45 text-[#FCE7F3]'
                            : getCellColor(cell.count)
                        } ${
                          !cell.isRestDay &&
                          (cell.count > 0
                            ? cell.count / maxDailyScale >= 0.8
                              ? 'text-[#0F172A]'
                              : 'text-white'
                            : 'text-[#9CA3AF]')
                        }`
                  } ${cell.isToday ? 'ring-1.5 ring-[#93C5FD]' : ''}`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: 37-Week Heatmap (Auto-Scrolled to Today on Mobile) */}
      {view === 'year' && (
        <div ref={scrollerRef} className="overflow-x-auto pb-1">
          <div className="inline-flex gap-[3.5px] min-w-full justify-between">
            {columns.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-[3.5px]">
                {week.map((cell) => {
                  const isToday = cell.dateKey === today;
                  const isRest = isHealthRestDay(data.healthByDate, cell.dateKey);
                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => openDayMemory(cell.dateKey)}
                      title={`${cell.dateKey}${isToday ? ' (Today)' : ''}${isRest ? ' · Rest day' : ''}: ${cell.count} check-ins`}
                      className={`w-[11px] h-[11px] sm:w-[12.5px] sm:h-[12.5px] rounded-[3px] transition-colors cursor-pointer ${
                        isRest ? 'bg-[#D98BA0]' : getCellColor(cell.count)
                      } ${isToday ? 'ring-1.5 ring-[#93C5FD] ring-offset-1 ring-offset-[#1B1D22]' : ''}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
