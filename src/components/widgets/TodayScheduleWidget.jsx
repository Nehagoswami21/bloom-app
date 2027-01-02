import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Check, Clock, Plus, Trash2, X } from 'lucide-react';
import { getTodayKey, normalizeThemeKey, ROOM_THEMES, useBloom } from '../../context/BloomContext';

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
  const { data, addTimeBlock, deleteTimeBlock, toggleTimeBlockDone } = useBloom();
  const isDark = ROOM_THEMES[normalizeThemeKey(data.profile?.roomTheme)]?.isDark ?? true;
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [startHour, setStartHour] = useState(10);
  const [durationHours, setDurationHours] = useState(1);
  const [color, setColor] = useState('sky');

  const today = getTodayKey();
  const doneBlockIds = data.completedBlocksByDate?.[today] || [];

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

  // Interleave real blocks and real free-time gaps (>= 0.5h)
  const timelineEntries = useMemo(() => {
    const entries = [];
    let cursor = TIMELINE_START;
    blocks.forEach((blk) => {
      const s = Number(blk.startHour);
      const d = Number(blk.durationHours) || 1;
      if (s - cursor >= 0.5) {
        entries.push({
          type: 'gap',
          key: `gap_${cursor}_${s}`,
          startHour: cursor,
          endHour: s,
          suggestedDuration: Math.min(2, Math.max(0.5, Math.floor((s - cursor) * 2) / 2)),
        });
      }
      entries.push({ type: 'block', key: blk.id, block: blk });
      cursor = Math.max(cursor, s + d);
    });
    if (TIMELINE_END - cursor >= 0.5) {
      entries.push({
        type: 'gap',
        key: `gap_${cursor}_end`,
        startHour: cursor,
        endHour: TIMELINE_END,
        suggestedDuration: Math.min(2, Math.max(0.5, Math.floor((TIMELINE_END - cursor) * 2) / 2)),
      });
    }
    return entries;
  }, [blocks]);

  const openComposerForGap = (gap) => {
    setStartHour(Math.round(gap.startHour * 2) / 2);
    setDurationHours(Math.min(1, gap.suggestedDuration));
    setAdding(true);
  };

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
    <section className="bloom-glass-card rounded-3xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium">
            Today&rsquo;s schedule
          </h2>
          <p style={{ color: 'var(--bloom-muted)' }} className="text-xs mt-0.5 flex items-center gap-1.5">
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
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="min-h-[34px] px-3 rounded-full border text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Week</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label={adding ? 'Close schedule form' : 'Add schedule block'}
            style={
              adding
                ? {
                    backgroundColor: 'var(--bloom-surface-alt)',
                    borderColor: 'var(--bloom-border)',
                    color: 'var(--bloom-text)',
                  }
                : {
                    backgroundColor: 'var(--bloom-accent)',
                    boxShadow: '0 4px 14px -4px var(--bloom-accent)',
                  }
            }
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              adding ? 'border hover:opacity-85' : 'text-white hover:brightness-110'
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
          style={{
            backgroundColor: 'var(--bloom-surface-alt)',
            borderColor: 'var(--bloom-border)',
          }}
          className="rounded-xl border p-3.5 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What are you making time for?"
              style={{
                backgroundColor: 'var(--bloom-surface)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="flex-1 min-h-[40px] px-3 rounded-xl border text-xs focus:outline-none focus:border-[#4B8BF5]"
            />
            <div className="flex items-center gap-2">
              <select
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                aria-label="Start hour"
                style={{
                  backgroundColor: 'var(--bloom-surface)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="flex-1 sm:flex-none min-h-[40px] px-2.5 rounded-xl border text-xs"
              >
                {Array.from({ length: 32 }, (_, i) => 6 + i * 0.5).map((hr) => (
                  <option key={hr} value={hr}>
                    {formatHour(hr)}
                  </option>
                ))}
              </select>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                aria-label="Duration"
                style={{
                  backgroundColor: 'var(--bloom-surface)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="min-h-[40px] px-2.5 rounded-xl border text-xs"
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

      {/* Multi-stop Time-of-Day Sky Gradient Backdrop (harmonized for dark obsidian & sunlit light themes!) */}
      <div
        className="relative overflow-hidden rounded-2xl border border-white/15 p-3.5 space-y-2.5"
        style={{
          background: isDark
            ? 'linear-gradient(120deg, #27324F 0%, #2D4A6B 36%, #4F3A56 72%, #222040 100%)'
            : 'linear-gradient(110deg, #F6CBAF 0%, #8FC5E8 34%, #E89C82 68%, #47427A 100%)',
        }}
      >
        <div className="flex items-center justify-between text-[10px] font-semibold text-white drop-shadow-xs px-0.5">
          <span>6a</span>
          <span>12p</span>
          <span>6p</span>
          <span>10p</span>
        </div>

        {/* Visual block ribbon + current time needle */}
        <div className="relative h-2.5 rounded-full bg-black/20 overflow-hidden">
          {blocks.map((blk) => {
            const left = Math.max(
              0,
              Math.min(96, ((blk.startHour - TIMELINE_START) / (TIMELINE_END - TIMELINE_START)) * 100)
            );
            const width = Math.max(
              4,
              Math.min(100 - left, ((blk.durationHours || 1) / (TIMELINE_END - TIMELINE_START)) * 100)
            );
            const accent = ACCENT_BAR[blk.color] || ACCENT_BAR.sky;
            return (
              <span
                key={`bar_${blk.id}`}
                title={`${blk.title} (${formatHour(blk.startHour)})`}
                style={{ left: `${left}%`, width: `${width}%`, backgroundColor: accent.bar }}
                className="absolute inset-y-0 rounded-full"
              />
            );
          })}
          <span
            aria-hidden="true"
            style={{ left: `${nowPct}%`, backgroundColor: '#FFFFFF' }}
            className="absolute inset-y-0 w-[2.5px] shadow-[0_0_8px_#FFFFFF]"
          />
        </div>

        {/* Clean White Translucent Event Cards + Real Free-Time Gap Pills */}
        {blocks.length === 0 ? (
          <button
            type="button"
            onClick={() => openComposerForGap({ startHour: 10, endHour: TIMELINE_END, suggestedDuration: 1 })}
            className="w-full rounded-xl border border-dashed border-white/65 bg-white/20 backdrop-blur-md px-3.5 py-3 text-center text-xs font-semibold text-white cursor-pointer hover:bg-white/30 transition-colors"
          >
            + Free until 10:00 PM — tap to plan a calm block
          </button>
        ) : (
          <div className="space-y-1.5">
            {timelineEntries.map((entry) => {
              if (entry.type === 'gap') {
                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => openComposerForGap(entry)}
                    className="w-full rounded-xl border border-dashed border-white/60 bg-black/26 hover:bg-black/36 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-white cursor-pointer transition-colors"
                  >
                    <span>+ Free until {formatHour(entry.endHour)}</span>
                    <span className="text-[10px] opacity-80 tabular-nums">
                      from {formatHour(entry.startHour)}
                    </span>
                  </button>
                );
              }

              const blk = entry.block;
              const accent = ACCENT_BAR[blk.color] || ACCENT_BAR.sky;
              const endHour = blk.startHour + (Number(blk.durationHours) || 1);
              const isPast = currentDecimalHour >= endHour;
              const isDone = doneBlockIds.includes(blk.id);
              return (
                <div
                  key={blk.id}
                  style={{
                    backgroundColor: isDone ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.90)',
                    color: '#1E2430',
                  }}
                  className="group rounded-xl px-3 py-2 backdrop-blur-md shadow-xs flex items-center gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => toggleTimeBlockDone(blk.id, today)}
                    aria-pressed={isDone}
                    aria-label={isDone ? `Mark ${blk.title} incomplete` : `Mark ${blk.title} complete`}
                    style={{
                      backgroundColor: isDone ? accent.bar : 'transparent',
                      borderColor: isDone ? accent.bar : '#94A3B8',
                      color: '#FFFFFF',
                    }}
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all"
                  >
                    {isDone && <Check className="w-3 h-3" strokeWidth={3} />}
                  </button>
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: accent.bar }}
                    className="w-1 h-7 rounded-full shrink-0"
                  />
                  <div className="w-[66px] shrink-0 text-[11px] font-semibold tabular-nums leading-tight text-[#334155]">
                    {formatHour(blk.startHour)}
                    <span className="block text-[10px] font-normal text-[#64748B]">
                      {blk.durationHours || 1}h
                    </span>
                  </div>
                  <p
                    className={`flex-1 min-w-0 text-xs font-semibold truncate ${
                      isDone ? 'line-through opacity-55' : isPast ? 'opacity-72' : ''
                    }`}
                  >
                    {blk.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => deleteTimeBlock(blk.id)}
                    aria-label={`Remove ${blk.title}`}
                    className="w-7 h-7 rounded-lg text-[#64748B] hover:text-red-500 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
