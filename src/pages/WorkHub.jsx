import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CalendarHeart,
  Check,
  Dumbbell,
  Home,
  Palmtree,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatDateKey, getTodayKey, useBloom } from '../context/BloomContext';

const STATUS_META = {
  office: { label: 'In Office', short: 'Offc', color: '#3B6FD4', bg: 'rgba(59,111,212,0.16)' },
  wfh: { label: 'WFH', short: 'WFH', color: '#3B8A68', bg: 'rgba(59,138,104,0.16)' },
  leave: { label: 'On Leave', short: 'Leave', color: '#D97B4A', bg: 'rgba(217,123,74,0.18)' },
  off: { label: 'Day Off', short: 'Off', color: '#8A8FA3', bg: 'rgba(138,143,163,0.16)' },
};

const CYCLE_ORDER = [null, 'office', 'wfh', 'leave', 'off'];

export default function WorkHub() {
  const {
    data,
    setWorkAttendance,
    updateWorkAllowances,
    addWeekendPlan,
    toggleWeekendPlan,
    deleteWeekendPlan,
  } = useBloom();

  const today = getTodayKey();
  const work = data.work || {
    monthlyWfhAllowance: 8,
    yearlyLeaveAllowance: 18,
    attendanceByDate: {},
    weekendPlans: [],
  };

  const [weekendDay, setWeekendDay] = useState('Saturday');
  const [weekendTitle, setWeekendTitle] = useState('');

  const now = new Date();
  const currentYear = String(now.getFullYear());
  const currentMonthPrefix = today.slice(0, 7);
  const monthLabel = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const stats = useMemo(() => {
    const map = work.attendanceByDate || {};
    let officeMonth = 0;
    let wfhMonth = 0;
    let leaveYear = 0;
    let leaveMonth = 0;

    for (const [dateKey, status] of Object.entries(map)) {
      if (dateKey.startsWith(currentMonthPrefix)) {
        if (status === 'office') officeMonth += 1;
        if (status === 'wfh') wfhMonth += 1;
        if (status === 'leave') leaveMonth += 1;
      }
      if (dateKey.startsWith(currentYear) && status === 'leave') {
        leaveYear += 1;
      }
    }

    const wfhLeft = Math.max(0, (work.monthlyWfhAllowance ?? 8) - wfhMonth);
    const leavesLeft = Math.max(0, (work.yearlyLeaveAllowance ?? 18) - leaveYear);

    // Sync Gym/workout count this month from Habits automatically
    const gymHabits = (data.habits || []).filter((h) => {
      const t = (h.title || '').toLowerCase();
      return t.includes('gym') || t.includes('workout') || t.includes('exercise') || t.includes('run');
    });
    const gymDates = new Set();
    for (const h of gymHabits) {
      for (const d of h.completedDates || []) {
        if (d.startsWith(currentMonthPrefix)) gymDates.add(d);
      }
    }

    return {
      officeMonth,
      wfhMonth,
      wfhLeft,
      leaveYear,
      leaveMonth,
      leavesLeft,
      gymDaysMonth: gymDates.size,
    };
  }, [work.attendanceByDate, work.monthlyWfhAllowance, work.yearlyLeaveAllowance, currentMonthPrefix, currentYear, data.habits]);

  const monthCells = useMemo(() => {
    const y = now.getFullYear();
    const m = now.getMonth();
    const firstWeekday = new Date(y, m, 1).getDay();
    const daysCount = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysCount; d += 1) {
      const key = formatDateKey(new Date(y, m, d));
      cells.push({
        day: d,
        key,
        status: work.attendanceByDate?.[key] || null,
        isToday: key === today,
      });
    }
    return cells;
  }, [work.attendanceByDate, today]);

  const todayStatus = work.attendanceByDate?.[today] || null;
  const satPlans = (work.weekendPlans || []).filter((p) => p.day === 'Saturday');
  const sunPlans = (work.weekendPlans || []).filter((p) => p.day === 'Sunday');

  const handleCycleCell = (dateKey, currentStatus) => {
    const idx = CYCLE_ORDER.indexOf(currentStatus || null);
    const next = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
    setWorkAttendance(dateKey, next);
  };

  const handleAddWeekend = (e) => {
    e.preventDefault();
    if (!weekendTitle.trim()) return;
    addWeekendPlan({ day: weekendDay, title: weekendTitle });
    setWeekendTitle('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#9CA3AF] font-medium">
            Work &amp; Balance Hub
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#F3F4F6] mt-1">
            Workday Rhythm
          </h1>
          <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
            Track office days, WFH &amp; leaves left, gym consistency, and protect your weekend
          </p>
        </div>

        <span className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#3B6FD4]/15 border border-[#3B6FD4]/30 text-xs font-semibold text-[#3B6FD4]">
          <Briefcase className="w-4 h-4" />
          <span>{monthLabel}</span>
        </span>
      </header>

      {/* Top 4 Employee Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 shadow-bloom space-y-1 text-[#F3F4F6]">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Office days</span>
            <Building2 className="w-4 h-4 text-[#3B6FD4]" />
          </div>
          <p className="font-serif text-3xl font-medium tabular-nums">{stats.officeMonth}</p>
          <p className="text-[11px] text-[#9CA3AF]">this month</p>
        </div>

        <div className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 shadow-bloom space-y-1 text-[#F3F4F6]">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>WFH left</span>
            <Home className="w-4 h-4 text-[#3B8A68]" />
          </div>
          <p className="font-serif text-3xl font-medium tabular-nums">{stats.wfhLeft}</p>
          <p className="text-[11px] text-[#9CA3AF]">
            {stats.wfhMonth} of {work.monthlyWfhAllowance} used
          </p>
        </div>

        <div className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 shadow-bloom space-y-1 text-[#F3F4F6]">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Leaves left</span>
            <Palmtree className="w-4 h-4 text-[#D97B4A]" />
          </div>
          <p className="font-serif text-3xl font-medium tabular-nums">{stats.leavesLeft}</p>
          <p className="text-[11px] text-[#9CA3AF]">
            {stats.leaveYear} of {work.yearlyLeaveAllowance} used ({currentYear})
          </p>
        </div>

        <div className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 shadow-bloom space-y-1 text-[#F3F4F6]">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Gym days</span>
            <Dumbbell className="w-4 h-4 text-[#E58D9D]" />
          </div>
          <p className="font-serif text-3xl font-medium tabular-nums">{stats.gymDaysMonth}</p>
          <p className="text-[11px] text-[#9CA3AF]">synced from Habits</p>
        </div>
      </div>

      {/* Today Status + Allowances + Monthly Attendance Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-4 text-[#F3F4F6]">
          <div>
            <h2 className="font-serif text-xl font-medium">Today&apos;s work mode</h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Tap one to log today cleanly
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {Object.entries(STATUS_META).map(([key, meta]) => {
              const active = todayStatus === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setWorkAttendance(today, active ? null : key)}
                  style={
                    active
                      ? { backgroundColor: meta.color, color: '#FFFFFF', borderColor: meta.color }
                      : { backgroundColor: meta.bg, borderColor: 'transparent', color: meta.color }
                  }
                  className="min-h-[46px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer"
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#2A2D35] grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Monthly WFH quota
              </span>
              <input
                type="number"
                min={0}
                max={31}
                value={work.monthlyWfhAllowance}
                onChange={(e) =>
                  updateWorkAllowances({ monthlyWfhAllowance: e.target.value })
                }
                className="mt-1 w-full min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Yearly leaves quota
              </span>
              <input
                type="number"
                min={0}
                max={120}
                value={work.yearlyLeaveAllowance}
                onChange={(e) =>
                  updateWorkAllowances({ yearlyLeaveAllowance: e.target.value })
                }
                className="mt-1 w-full min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
              />
            </label>
          </div>
        </section>

        {/* Interactive Monthly Attendance Grid */}
        <section className="lg:col-span-7 rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom space-y-3 text-[#F3F4F6]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-medium">Attendance Calendar</h2>
              <p className="text-xs text-[#9CA3AF]">
                Tap any day to cycle: Office → WFH → Leave → Off
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px]">
              {Object.entries(STATUS_META).map(([k, m]) => (
                <span key={k} className="inline-flex items-center gap-1 text-[#9CA3AF]">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                  {m.short}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="text-center text-[10px] font-semibold text-[#9CA3AF]">
                {d}
              </div>
            ))}
            {monthCells.map((cell, idx) => {
              if (!cell) return <div key={`we_${idx}`} className="h-9" />;
              const meta = cell.status ? STATUS_META[cell.status] : null;
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => handleCycleCell(cell.key, cell.status)}
                  style={
                    meta
                      ? { backgroundColor: meta.bg, borderColor: meta.color, color: meta.color }
                      : undefined
                  }
                  className={`h-9 rounded-xl border text-[11px] font-semibold flex flex-col items-center justify-center transition-all cursor-pointer ${
                    meta ? '' : 'bg-[#141518] border-[#262932] text-[#9CA3AF]'
                  } ${cell.isToday ? 'ring-1.5 ring-[#3B6FD4]' : ''}`}
                >
                  <span className="leading-none tabular-nums">{cell.day}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Weekend Planner (Keep work & personal life happily apart) */}
      <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-4 text-[#F3F4F6]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E58D9D]/15 text-[#E58D9D] flex items-center justify-center shrink-0">
              <CalendarHeart className="w-4.5 h-4.5" />
            </span>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-medium">Weekend Planner</h2>
              <p className="text-xs text-[#9CA3AF]">
                Plan your Saturday &amp; Sunday so work never spills into your rest
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAddWeekend} className="flex flex-col sm:flex-row gap-2">
          <select
            value={weekendDay}
            onChange={(e) => setWeekendDay(e.target.value)}
            aria-label="Weekend day"
            className="min-h-[42px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
          >
            <option value="Saturday">Saturday</option>
            <option value="Sunday">Sunday</option>
          </select>
          <input
            type="text"
            value={weekendTitle}
            onChange={(e) => setWeekendTitle(e.target.value)}
            placeholder="e.g., Morning gym, coffee with friends, laundry & slow nap..."
            className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
          />
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-[#3B6FD4] hover:bg-[#315EB8] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add plan</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { day: 'Saturday', items: satPlans },
            { day: 'Sunday', items: sunPlans },
          ].map((col) => (
            <div
              key={col.day}
              className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2.5"
            >
              <h3 className="font-serif text-lg font-medium">{col.day}</h3>
              {col.items.length === 0 ? (
                <p className="text-xs text-[#9CA3AF]">Wide open — protect your peace.</p>
              ) : (
                <ul className="space-y-2">
                  {col.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[#1B1D22] border border-[#2A2D35] px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => toggleWeekendPlan(item.id)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            item.done
                              ? 'bg-[#3B8A68] border-[#3B8A68] text-white'
                              : 'border-[#64748B]'
                          }`}
                        >
                          {item.done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                        </span>
                        <span
                          className={`text-xs sm:text-sm truncate ${
                            item.done ? 'line-through text-[#9CA3AF]' : ''
                          }`}
                        >
                          {item.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteWeekendPlan(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="w-7 h-7 rounded-lg text-[#9CA3AF] hover:text-red-400 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
