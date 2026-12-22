import { Briefcase, Building2, ChevronRight, Home, Palmtree } from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';

export default function WorkPulseWidget() {
  const { data, setWorkAttendance, setActiveTab } = useBloom();
  if (data.profile?.accountType !== 'work') return null;

  const today = getTodayKey();
  const work = data.work || {
    monthlyWfhAllowance: 8,
    yearlyLeaveAllowance: 18,
    attendanceByDate: {},
    weekendPlans: [],
  };

  const todayStatus = work.attendanceByDate?.[today] || null;
  const monthPrefix = today.slice(0, 7);
  const yearPrefix = today.slice(0, 4);

  let officeMonth = 0;
  let wfhMonth = 0;
  let leaveYear = 0;
  for (const [d, s] of Object.entries(work.attendanceByDate || {})) {
    if (d.startsWith(monthPrefix) && s === 'office') officeMonth += 1;
    if (d.startsWith(monthPrefix) && s === 'wfh') wfhMonth += 1;
    if (d.startsWith(yearPrefix) && s === 'leave') leaveYear += 1;
  }
  const wfhLeft = Math.max(0, (work.monthlyWfhAllowance ?? 8) - wfhMonth);
  const leavesLeft = Math.max(0, (work.yearlyLeaveAllowance ?? 18) - leaveYear);
  const weekendCount = (work.weekendPlans || []).filter((p) => !p.done).length;

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 sm:p-5 shadow-bloom flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 text-[#F3F4F6]">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <span className="w-10 h-10 rounded-xl bg-[#3B6FD4]/15 border border-[#3B6FD4]/30 text-[#3B6FD4] flex items-center justify-center shrink-0">
          <Briefcase className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-serif text-lg font-medium leading-tight">Work Pulse</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <span className="inline-flex items-center gap-1">
              <Building2 className="w-3 h-3 text-[#3B6FD4]" />
              {officeMonth} office
            </span>
            <span className="inline-flex items-center gap-1">
              <Home className="w-3 h-3 text-[#3B8A68]" />
              {wfhLeft} WFH left
            </span>
            <span className="inline-flex items-center gap-1">
              <Palmtree className="w-3 h-3 text-[#D97B4A]" />
              {leavesLeft} leaves left
            </span>
            {weekendCount > 0 && <span>· {weekendCount} weekend plans</span>}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {[
          { id: 'office', label: 'Office', color: '#3B6FD4' },
          { id: 'wfh', label: 'WFH', color: '#3B8A68' },
          { id: 'leave', label: 'Leave', color: '#D97B4A' },
        ].map((btn) => {
          const active = todayStatus === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setWorkAttendance(today, active ? null : btn.id)}
              style={
                active
                  ? { backgroundColor: btn.color, color: '#FFFFFF', borderColor: btn.color }
                  : { borderColor: `${btn.color}55`, color: btn.color }
              }
              className="min-h-[34px] px-3 rounded-full border text-xs font-semibold transition-all cursor-pointer"
            >
              {btn.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveTab('work')}
          className="min-h-[34px] px-3 rounded-full bg-[#141518] border border-[#2A2D35] text-xs font-medium text-[#F3F4F6] inline-flex items-center gap-1 cursor-pointer"
        >
          <span>Planner</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
}
