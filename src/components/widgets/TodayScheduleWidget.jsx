import { useState } from 'react';
import { CalendarDays, Plus, Trash2, X } from 'lucide-react';
import { PASTEL_THEMES, useBloom } from '../../context/BloomContext';

const TIMELINE_START = 6;
const TIMELINE_END = 22;

function formatShortTime(hourFloat) {
  const hrs = Math.floor(hourFloat);
  const mins = Math.round((hourFloat - hrs) * 60);
  const period = hrs >= 12 ? 'pm' : 'am';
  const hr12 = hrs % 12 === 0 ? 12 : hrs % 12;
  return mins === 0 ? `${hr12} ${period}` : `${hr12}:${String(mins).padStart(2, '0')} ${period}`;
}

export default function TodayScheduleWidget() {
  const { data, addTimeBlock, deleteTimeBlock, setActiveTab } = useBloom();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [startHour, setStartHour] = useState(11);
  const [durationHours, setDurationHours] = useState(1);

  const jsDay = new Date().getDay();
  const todayDayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const todayBlocks = (data.timeBlocks || [])
    .filter((b) => b.dayIndex === todayDayIdx)
    .sort((a, b) => a.startHour - b.startHour);

  const now = new Date();
  const currentFloat = now.getHours() + now.getMinutes() / 60;
  const clampedNow = Math.max(TIMELINE_START, Math.min(TIMELINE_END, currentFloat));
  const nowPct = ((clampedNow - TIMELINE_START) / (TIMELINE_END - TIMELINE_START)) * 100;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTimeBlock({
      title,
      dayIndex: todayDayIdx,
      startHour,
      durationHours,
      color: 'sky',
    });
    setTitle('');
    setShowAdd(false);
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#2A2D35] shadow-bloom flex flex-col justify-between min-h-[250px] text-white">
      {/* Scenic Horizontal Sky Gradient: morning blue-green -> noon -> sunset -> night indigo */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, #2D6E7E 0%, #4E9BB0 26%, #D68A6E 58%, #5D3E78 80%, #191E42 100%)',
        }}
      />

      {/* Glowing Sun Arc SVG */}
      <svg
        viewBox="0 0 600 180"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M 20 155 Q 240 10 470 155"
          fill="none"
          stroke="#FFE6A8"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <circle cx="240" cy="48" r="16" fill="#FFE8A3" opacity="0.7" />
      </svg>

      {/* Header */}
      <div className="relative z-10 px-5 pt-4 pb-2 flex items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-white drop-shadow-xs">
            Today&apos;s schedule
          </h2>
          <p className="text-xs text-white/80">
            {todayBlocks.length} blocks · {formatShortTime(currentFloat)} now
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className="px-3 py-1.5 rounded-full bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/20 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Open day</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            aria-label="Add schedule block"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1B1D22] flex items-center justify-center shadow-sm cursor-pointer"
          >
            {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Inline quick-add block form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="relative z-20 mx-5 mb-2 p-3 rounded-2xl bg-[#141518]/90 backdrop-blur-md border border-white/20 flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Block title (e.g., Study)..."
            className="flex-1 min-w-[140px] min-h-[38px] px-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/60 focus:outline-none"
          />
          <select
            value={startHour}
            onChange={(e) => setStartHour(Number(e.target.value))}
            className="min-h-[38px] px-2.5 rounded-xl bg-[#20232B] border border-white/15 text-xs text-white"
          >
            {Array.from({ length: 28 }, (_, i) => 6 + i * 0.5).map((hr) => (
              <option key={hr} value={hr}>
                {formatShortTime(hr)}
              </option>
            ))}
          </select>
          <select
            value={durationHours}
            onChange={(e) => setDurationHours(Number(e.target.value))}
            className="min-h-[38px] px-2.5 rounded-xl bg-[#20232B] border border-white/15 text-xs text-white"
          >
            {[0.5, 1, 1.5, 2, 3].map((d) => (
              <option key={d} value={d}>
                {d}h
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="min-h-[38px] px-3.5 rounded-xl bg-[#4B8BF5] text-white text-xs font-semibold cursor-pointer"
          >
            Add
          </button>
        </form>
      )}

      {/* Horizontal Timeline with Frosted White Pills & Current Time Line */}
      <div className="relative z-10 px-5 pb-4 pt-3 flex-1 flex flex-col justify-end">
        <div className="relative min-h-[124px] rounded-2xl bg-black/15 border border-white/15 p-3 overflow-x-auto">
          {/* Vertical Current Time Line */}
          <div
            aria-hidden="true"
            style={{ left: `${nowPct}%` }}
            className="hidden sm:block absolute top-2 bottom-6 w-[2px] bg-white/85 shadow-[0_0_10px_rgba(255,255,255,0.8)] z-10 pointer-events-none"
          >
            <span className="absolute -top-1 -left-[3.5px] w-2 h-2 rounded-full bg-white" />
          </div>

          {/* Floating Frosted White Pill Cards */}
          <div className="relative z-20 flex flex-wrap gap-2.5 items-center">
            {todayBlocks.length === 0 ? (
              <p className="text-xs text-white/80 py-4 px-2">
                No blocks scheduled yet — click + to place a focus or wellness block.
              </p>
            ) : (
              todayBlocks.map((blk) => {
                const theme = PASTEL_THEMES[blk.color] || PASTEL_THEMES.sky;
                const endHr = blk.startHour + blk.durationHours;
                const timeText =
                  blk.durationHours >= 1.5
                    ? `Until ${formatShortTime(endHr)}`
                    : formatShortTime(blk.startHour);

                return (
                  <div
                    key={blk.id}
                    className="group inline-flex items-center gap-2 rounded-full bg-white/92 backdrop-blur-md text-[#1F242D] pl-3 pr-2.5 py-1.5 shadow-md"
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${theme.dot}`} />
                    <span className="text-xs font-semibold">{blk.title}</span>
                    <span className="text-[11px] font-medium text-[#6B7280]">{timeText}</span>
                    <button
                      type="button"
                      onClick={() => deleteTimeBlock(blk.id)}
                      aria-label={`Remove ${blk.title}`}
                      className="w-4 h-4 rounded-full text-[#9CA3AF] hover:text-[#DC2626] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Time Axis Labels */}
        <div className="flex justify-between text-[10px] font-semibold text-white/75 px-1 mt-2">
          <span>9 am</span>
          <span>12 pm</span>
          <span>3 pm</span>
          <span>6 pm</span>
          <span>9 pm</span>
        </div>
      </div>
    </section>
  );
}
