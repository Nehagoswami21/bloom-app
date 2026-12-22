import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, X } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';

function formatHour(hr) {
  const whole = Math.floor(hr);
  const mins = Math.round((hr - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const displayHour = whole > 12 ? whole - 12 : whole === 0 ? 12 : whole;
  return mins > 0
    ? `${displayHour}:${String(mins).padStart(2, '0')} ${suffix}`
    : `${displayHour}:00 ${suffix}`;
}

const ACCENT_BAR = {
  sage: { bar: '#65B278', bg: 'rgba(101, 178, 120, 0.14)', pillText: '#7AD18F' },
  blush: { bar: '#E58D9D', bg: 'rgba(229, 141, 157, 0.14)', pillText: '#F4A9B8' },
  butter: { bar: '#E5B85C', bg: 'rgba(229, 184, 92, 0.14)', pillText: '#F4CF7B' },
  lavender: { bar: '#8D9AE0', bg: 'rgba(141, 154, 224, 0.16)', pillText: '#B5BFF6' },
  sky: { bar: '#6CA7E8', bg: 'rgba(108, 167, 232, 0.15)', pillText: '#95C4F8' },
};

const TIMELINE_START = 6;
const TIMELINE_END = 22;

export default function TodayScheduleWidget({ onNavigate }) {
  const { data, addTimeBlock, deleteTimeBlock } = useBloom();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [startHour, setStartHour] = useState(10);
  const [durationHours, setDurationHours] = useState(1);
  const [color, setColor] = useState('sky');

  const jsDay = new Date().getDay();
  const mondayIdx = (jsDay + 6) % 7;

  const now = new Date();
  const currentDecimalHour = now.getHours() + now.getMinutes() / 60;
  const clampedNow = Math.min(TIMELINE_END, Math.max(TIMELINE_START, currentDecimalHour));
  const nowPct = ((clampedNow - TIMELINE_START) / (TIMELINE_END - TIMELINE_START)) * 100;

  const blocks = useMemo(
    () =>
      data.timeBlocks
        .filter((b) => b.dayIndex === mondayIdx)
        .sort((a, b) => a.startHour - b.startHour),
    [data.timeBlocks, mondayIdx]
  );

  const totalHours = blocks.reduce((sum, b) => sum + (Number(b.durationHours) || 1), 0);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTimeBlock({
      title: title.trim(),
      dayIndex: mondayIdx,
      startHour: Number(startHour),
      durationHours: Number(durationHours),
      color,
    });
    setTitle('');
    setAdding(false);
  };

  return (
    <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom flex flex-col gap-4 text-[#F3F4F6]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB]">
            Today&rsquo;s schedule
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#6C9BF5]" />
            <span>
              {blocks.length === 0
                ? 'Open day ahead'
                : `${blocks.length} ${blocks.length === 1 ? 'block' : 'blocks'} · ${
                    Number.isInteger(totalHours) ? totalHours : totalHours.toFixed(1)
                  }h planned`}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="min-h-[34px] px-3 rounded-full bg-white/[0.06] hover:bg-white/12 border border-[#2E323D] text-xs font-medium text-[#E5E7EB] flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Week</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label={adding ? 'Close schedule form' : 'Add schedule block'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              adding
                ? 'bg-white/10 text-[#F3F4F6]'
                : 'bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white shadow-[0_4px_14px_-4px_rgba(75,139,245,0.65)]'
            }`}
          >
            {adding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Inline Add Block Composer (theme-safe contrast on every theme) */}
      {adding && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl bg-[#141518] border border-[#2A2D35] p-3.5 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What are you making time for?"
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs text-[#F3F4F6] focus:outline-none focus:border-[#4B8BF5]"
            />
            <div className="flex items-center gap-2">
              <select
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                aria-label="Start hour"
                className="flex-1 sm:flex-none min-h-[40px] px-2.5 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs text-[#F3F4F6]"
              >
                {Array.from({ length: 16 }, (_, i) => i + 6).map((hr) => (
                  <option key={hr} value={hr}>
                    {formatHour(hr)}
                  </option>
                ))}
              </select>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                aria-label="Duration"
                className="min-h-[40px] px-2.5 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs text-[#F3F4F6]"
              >
                {[0.5, 1, 1.5, 2, 3].map((d) => (
                  <option key={d} value={d}>
                    {d}h
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              {Object.entries(ACCENT_BAR).map(([key, style]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-label={`Color ${key}`}
                  style={{ backgroundColor: style.bar }}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                    color === key ? 'scale-110 ring-2 ring-[#6C9BF5] ring-offset-1' : 'opacity-65'
                  }`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="min-h-[36px] px-4 rounded-xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-xs font-semibold cursor-pointer"
            >
              Add block
            </button>
          </div>
        </form>
      )}

      {/* Clean Sky Rhythm Timeline Bar (pure visual time-of-day bar, zero text collisions) */}
      <div className="rounded-xl overflow-hidden border border-[#2A2D35]">
        <div
          className="relative h-8 flex items-center justify-between px-3 text-[10px] font-semibold text-white/90"
          style={{
            background:
              'linear-gradient(90deg, #4B799E 0%, #7EAFC9 32%, #DFAB87 68%, #47507B 100%)',
          }}
        >
          {/* Scheduled block markers on the rhythm bar */}
          {blocks.map((blk) => {
            const left = Math.max(
              0,
              Math.min(96, ((blk.startHour - TIMELINE_START) / (TIMELINE_END - TIMELINE_START)) * 100)
            );
            const width = Math.max(
              3,
              Math.min(
                100 - left,
                ((blk.durationHours || 1) / (TIMELINE_END - TIMELINE_START)) * 100
              )
            );
            const accent = ACCENT_BAR[blk.color] || ACCENT_BAR.sky;
            return (
              <span
                key={`bar_${blk.id}`}
                title={`${blk.title} (${formatHour(blk.startHour)})`}
                style={{ left: `${left}%`, width: `${width}%`, backgroundColor: accent.bar }}
                className="absolute bottom-0.5 h-1.5 rounded-full opacity-95"
              />
            );
          })}

          {/* Current time indicator */}
          <div
            aria-hidden="true"
            style={{ left: `${nowPct}%` }}
            className="absolute inset-y-0 w-[2px] bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
          >
            <span className="absolute top-1 -translate-x-1/2 w-2 h-2 rounded-full bg-white" />
          </div>

          <span className="relative z-10 drop-shadow-xs">6a</span>
          <span className="relative z-10 drop-shadow-xs">12p</span>
          <span className="relative z-10 drop-shadow-xs">6p</span>
          <span className="relative z-10 drop-shadow-xs">10p</span>
        </div>
      </div>

      {/* Tidy Chronological Agenda List */}
      {blocks.length === 0 ? (
        <div className="rounded-xl bg-[#141518] border border-dashed border-[#2A2D35] px-4 py-6 text-center space-y-1.5">
          <p className="text-sm font-serif text-[#F3F4F6]">Clear sky ahead</p>
          <p className="text-xs text-[#9CA3AF]">
            Tap <span className="font-semibold text-[#6C9BF5]">+</span> to set aside a calm block for today.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {blocks.map((blk) => {
            const accent = ACCENT_BAR[blk.color] || ACCENT_BAR.sky;
            const endHour = blk.startHour + (Number(blk.durationHours) || 1);
            const isNow =
              currentDecimalHour >= blk.startHour && currentDecimalHour < endHour;
            const isPast = currentDecimalHour >= endHour;

            return (
              <div
                key={blk.id}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 border transition-colors ${
                  isNow
                    ? 'bg-[#141518] border-[#4B8BF5]/50'
                    : 'bg-[#141518] border-[#262932]'
                }`}
              >
                {/* Left colored stripe */}
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: accent.bar }}
                  className="w-1.5 h-9 rounded-full shrink-0"
                />

                {/* Fixed tidy time slot column */}
                <div className="w-[74px] shrink-0">
                  <p className="text-xs font-semibold text-[#F3F4F6] tabular-nums leading-tight">
                    {formatHour(blk.startHour)}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF] tabular-nums leading-tight mt-0.5">
                    {formatHour(endHour)}
                  </p>
                </div>

                {/* Title + tidy status / duration */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      isPast ? 'text-[#9CA3AF] line-through decoration-[#6B7280]' : 'text-[#F3F4F6]'
                    }`}
                  >
                    {blk.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      style={{ backgroundColor: accent.bg, color: accent.bar }}
                      className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold"
                    >
                      {blk.durationHours || 1}h
                    </span>
                    {isNow && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#65B278]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#65B278] animate-pulse" />
                        Now
                      </span>
                    )}
                    {isPast && (
                      <span className="text-[10px] font-medium text-[#6B7280]">Done</span>
                    )}
                  </div>
                </div>

                {/* Always tappable delete icon on Android touchscreens */}
                <button
                  type="button"
                  onClick={() => deleteTimeBlock(blk.id)}
                  aria-label={`Remove ${blk.title}`}
                  className="w-8 h-8 rounded-lg text-[#9CA3AF] hover:text-red-400 hover:bg-red-500/10 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex items-center justify-center shrink-0 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
