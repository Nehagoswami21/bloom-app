import { useState } from 'react';
import { ChevronDown, Clock, Inbox, Plus, Trash2, X } from 'lucide-react';
import { normalizeThemeKey, PASTEL_THEMES, ROOM_THEMES, useBloom } from '../context/BloomContext';

const DAYS = [
  { index: 0, short: 'Mon', full: 'Monday' },
  { index: 1, short: 'Tue', full: 'Tuesday' },
  { index: 2, short: 'Wed', full: 'Wednesday' },
  { index: 3, short: 'Thu', full: 'Thursday' },
  { index: 4, short: 'Fri', full: 'Friday' },
  { index: 5, short: 'Sat', full: 'Saturday' },
  { index: 6, short: 'Sun', full: 'Sunday' },
];

const BLOCK_STYLES_DARK = {
  sage: { bg: 'rgba(111,146,119,0.24)', border: 'rgba(111,146,119,0.52)', title: '#D6F0DC', meta: '#A3C9AC' },
  blush: { bg: 'rgba(229,141,157,0.22)', border: 'rgba(229,141,157,0.52)', title: '#FCD7DF', meta: '#E8B1BC' },
  butter: { bg: 'rgba(229,184,92,0.22)', border: 'rgba(229,184,92,0.52)', title: '#FCEAB8', meta: '#DFC484' },
  lavender: { bg: 'rgba(158,136,220,0.24)', border: 'rgba(158,136,220,0.52)', title: '#E4DCFC', meta: '#BDB0E6' },
  sky: { bg: 'rgba(108,167,232,0.24)', border: 'rgba(108,167,232,0.52)', title: '#CFE6FD', meta: '#9EC4EE' },
};

const BLOCK_STYLES_LIGHT = {
  sage: { bg: '#E6F2E8', border: '#A7CBAF', title: '#1F4228', meta: '#3E6B49' },
  blush: { bg: '#FBEAEF', border: '#E4AEB9', title: '#5A1E2D', meta: '#874050' },
  butter: { bg: '#FDF3D7', border: '#E0C375', title: '#523C0E', meta: '#7A5E21' },
  lavender: { bg: '#EEE9FB', border: '#C0B0E8', title: '#332459', meta: '#5B488C' },
  sky: { bg: '#E6F1FC', border: '#9BC1E9', title: '#173A63', meta: '#356091' },
};

const START_HOUR = 6;
const END_HOUR = 22;
const HOUR_HEIGHT = 44;

function formatHourLabel(hourFloat) {
  const hrs = Math.floor(hourFloat);
  const mins = Math.round((hourFloat - hrs) * 60);
  const period = hrs >= 12 ? 'PM' : 'AM';
  const displayHr = hrs % 12 === 0 ? 12 : hrs % 12;
  return `${displayHr}:${String(mins).padStart(2, '0')} ${period}`;
}

export default function Calendar() {
  const {
    data,
    addTimeBlock,
    deleteTimeBlock,
    addUnscheduledBlock,
    deleteUnscheduledBlock,
  } = useBloom();

  const isDark = ROOM_THEMES[normalizeThemeKey(data.profile?.roomTheme)]?.isDark ?? true;
  const blockPalette = isDark ? BLOCK_STYLES_DARK : BLOCK_STYLES_LIGHT;

  const jsDay = new Date().getDay();
  const initialDayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const [mobileDay, setMobileDay] = useState(initialDayIdx);
  const [calMode, setCalMode] = useState('week'); // 'month' | 'week' | 'day' | 'plan'

  const [title, setTitle] = useState('');
  const [dayIndex, setDayIndex] = useState(initialDayIdx);
  const [startHour, setStartHour] = useState(9);
  const [durationHours, setDurationHours] = useState(1.5);
  const [color, setColor] = useState('sage');

  const [selectedTrayId, setSelectedTrayId] = useState(null);
  const [dropDay, setDropDay] = useState(initialDayIdx);
  const [dropHour, setDropHour] = useState(18);
  const [newTrayTitle, setNewTrayTitle] = useState('');
  const [newTrayHours, setNewTrayHours] = useState(1);
  const [dragTrayItem, setDragTrayItem] = useState(null);

  const unscheduled = data.unscheduledBlocks || [];
  const selectedTrayItem = unscheduled.find((u) => u.id === selectedTrayId) || null;

  const handleAddBlock = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTimeBlock({
      title,
      dayIndex,
      startHour,
      durationHours,
      color,
    });
    setTitle('');
  };

  const handleAddTrayItem = (e) => {
    e.preventDefault();
    if (!newTrayTitle.trim()) return;
    addUnscheduledBlock({
      title: newTrayTitle,
      durationHours: newTrayHours,
      color: 'butter',
    });
    setNewTrayTitle('');
  };

  const handleDropTrayItem = (item, targetDayIdx, targetHour = dropHour) => {
    if (!item) return;
    addTimeBlock({
      title: item.title,
      dayIndex: targetDayIdx,
      startHour: targetHour,
      durationHours: item.durationHours || 1,
      color: item.color || 'sage',
    });
    setSelectedTrayId(null);
  };

  const hoursList = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
  const timelineHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  const blocksForDay = (dIdx) =>
    data.timeBlocks
      .filter((b) => b.dayIndex === dIdx)
      .sort((a, b) => a.startHour - b.startHour);

  return (
    <div className="space-y-5">
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p style={{ color: 'var(--bloom-muted)' }} className="text-xs uppercase tracking-[0.14em] font-medium">
              Weekly Rhythm
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-1">
              {new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div
              role="tablist"
              aria-label="Calendar view mode"
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
              }}
              className="inline-flex items-center rounded-full border p-1"
            >
              {[
                { id: 'month', label: 'Month' },
                { id: 'week', label: 'Week' },
                { id: 'day', label: 'Day' },
                { id: 'plan', label: 'Plan' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={calMode === m.id}
                  onClick={() => setCalMode(m.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    calMode === m.id
                      ? 'bg-[var(--bloom-surface)] shadow-xs text-[var(--bloom-text)]'
                      : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <a
              href="#add-event-bar"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('add-event-title')?.focus();
              }}
              className="bloom-cta-glow min-h-[38px] px-4 rounded-full text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>Event</span>
            </a>
          </div>
        </div>

        {/* Starry Indigo / Aurora Header Date Strip (glowing moon behind active day) */}
        <div
          className="relative overflow-hidden rounded-3xl border border-white/10 p-4 text-white shadow-bloom"
          style={{
            background: 'linear-gradient(135deg, #101538 0%, #25265E 50%, #524082 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 right-12 w-48 h-48 rounded-full opacity-35"
            style={{
              background: 'radial-gradient(circle, rgba(130,214,250,0.7) 0%, transparent 72%)',
            }}
          />
          <div className="relative z-10 grid grid-cols-7 gap-1.5 text-center">
            {DAYS.map((d) => {
              const now = new Date();
              const diff = d.index - initialDayIdx;
              const dateNum = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff).getDate();
              const active = mobileDay === d.index;
              return (
                <button
                  key={d.index}
                  type="button"
                  onClick={() => {
                    setMobileDay(d.index);
                    setDayIndex(d.index);
                  }}
                  className="relative py-2 rounded-2xl flex flex-col items-center gap-1 cursor-pointer transition-all"
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255,244,205,0.52) 0%, rgba(255,232,165,0.16) 52%, transparent 74%)',
                      }}
                    />
                  )}
                  <span className="relative text-[10px] font-medium opacity-75">
                    {d.short.slice(0, 1)}
                  </span>
                  <span
                    style={
                      active
                        ? {
                            backgroundColor: '#FFFFFF',
                            color: '#1E1C3A',
                            boxShadow: '0 0 18px rgba(255,244,205,0.85)',
                          }
                        : undefined
                    }
                    className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums transition-all ${
                      active ? 'scale-105' : 'text-white/90 hover:bg-white/10'
                    }`}
                  >
                    {dateNum}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      blocksForDay(d.index).length > 0 ? 'bg-[#FDE08C]' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Month Overview Grid (when Month tab active) */}
      {calMode === 'month' && (
        <section className="bloom-glass-card rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium">
              {new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <span style={{ color: 'var(--bloom-muted)' }} className="text-xs">
              {data.timeBlocks.length} weekly blocks repeating
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold opacity-65">
            {DAYS.map((d) => (
              <div key={`mh_${d.index}`}>{d.short}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {(() => {
              const now = new Date();
              const year = now.getFullYear();
              const month = now.getMonth();
              const firstJs = new Date(year, month, 1).getDay();
              const lead = (firstJs + 6) % 7;
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const cells = [];
              for (let i = 0; i < lead; i += 1) cells.push(null);
              for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
              return cells.map((d, i) => {
                if (!d) return <div key={`me_${i}`} className="h-14" />;
                const monIdx = (new Date(year, month, d).getDay() + 6) % 7;
                const count = blocksForDay(monIdx).length;
                const isToday = d === now.getDate();
                return (
                  <button
                    key={`md_${d}`}
                    type="button"
                    onClick={() => {
                      setMobileDay(monIdx);
                      setCalMode('day');
                    }}
                    style={
                      isToday
                        ? { borderColor: '#6F5CE6', backgroundColor: 'rgba(111,92,230,0.16)' }
                        : { borderColor: 'var(--bloom-border)', backgroundColor: 'var(--bloom-surface-alt)' }
                    }
                    className="h-14 rounded-xl border p-1.5 flex flex-col items-center justify-between cursor-pointer hover:opacity-90"
                  >
                    <span className={`text-xs font-semibold tabular-nums ${isToday ? 'text-[#8B7BF5]' : ''}`}>
                      {d}
                    </span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: Math.min(3, count) }).map((_, k) => (
                        <span key={k} className="w-1.5 h-1.5 rounded-full bg-[#6C9BF5]" />
                      ))}
                    </div>
                  </button>
                );
              });
            })()}
          </div>
        </section>
      )}

      {/* Unscheduled Tray (theme-aware across all 6 room themes) */}
      {(calMode === 'plan' || calMode === 'week') && (
      <section
        style={{
          borderColor: 'var(--bloom-glass-border)',
          color: 'var(--bloom-text)',
        }}
        className="bloom-glass-card rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 text-[#D9A441]" />
            <h2 className="font-serif text-lg sm:text-xl font-medium">
              Things that never make it in
            </h2>
            <span style={{ color: 'var(--bloom-muted)' }} className="text-xs hidden sm:inline">
              — tap or drag any chip onto a day
            </span>
          </div>

          <form onSubmit={handleAddTrayItem} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newTrayTitle}
              onChange={(e) => setNewTrayTitle(e.target.value)}
              placeholder="Add chip..."
              aria-label="New unscheduled chip title"
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="w-32 sm:w-40 min-h-[36px] px-3 rounded-xl border text-xs placeholder:opacity-55 focus:outline-none focus:border-[#6C9BF5]"
            />
            <button
              type="button"
              onClick={() => {
                const opts = [0.5, 1, 1.5, 2, 3];
                const idx = opts.indexOf(newTrayHours);
                setNewTrayHours(opts[(idx + 1) % opts.length]);
              }}
              aria-label={`Unscheduled chip duration: ${newTrayHours} hours (tap to change)`}
              title="Tap to change duration"
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="h-[36px] px-3 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer hover:opacity-90 tabular-nums shrink-0"
            >
              <span>{newTrayHours}h</span>
              <ChevronDown style={{ color: 'var(--bloom-muted)' }} className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="submit"
              aria-label="Add to unscheduled tray"
              className="min-h-[36px] px-3 rounded-xl bg-[#E5B85C] hover:bg-[#D4A64A] text-[#141518] text-xs font-bold cursor-pointer"
            >
              +
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {unscheduled.map((item) => {
            const bs = blockPalette[item.color] || blockPalette.sage;
            const isSelected = selectedTrayId === item.id;
            return (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragTrayItem(item)}
                onDragEnd={() => setDragTrayItem(null)}
                style={
                  isSelected
                    ? { backgroundColor: '#4B8BF5', borderColor: '#4B8BF5', color: '#FFFFFF' }
                    : { backgroundColor: bs.bg, borderColor: bs.border, color: bs.title }
                }
                className="inline-flex items-center gap-1 rounded-full border pl-3 pr-1.5 py-1 transition-all cursor-grab active:cursor-grabbing"
              >
                <button
                  type="button"
                  onClick={() => setSelectedTrayId(isSelected ? null : item.id)}
                  className="text-xs font-semibold flex items-center gap-1.5 min-h-[28px] cursor-pointer"
                >
                  <span>{item.title}</span>
                  <span className="opacity-75">{item.durationHours}h</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isSelected) setSelectedTrayId(null);
                    deleteUnscheduledBlock(item.id);
                  }}
                  aria-label={`Remove ${item.title} from tray`}
                  className="w-5 h-5 rounded-full hover:bg-black/10 flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>

        {selectedTrayItem && (
          <div
            style={{
              backgroundColor: 'var(--bloom-surface-alt)',
              borderColor: 'var(--bloom-border)',
              color: 'var(--bloom-text)',
            }}
            className="rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2.5"
          >
            <span className="text-xs font-semibold">
              Drop &ldquo;{selectedTrayItem.title}&rdquo; ({selectedTrayItem.durationHours}h) into:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={dropDay}
                onChange={(e) => setDropDay(Number(e.target.value))}
                aria-label="Choose day to drop block"
                style={{
                  backgroundColor: 'var(--bloom-surface)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="min-h-[38px] px-3 rounded-xl border text-xs font-medium"
              >
                {DAYS.map((d) => (
                  <option key={d.index} value={d.index}>
                    {d.full}
                  </option>
                ))}
              </select>
              <select
                value={dropHour}
                onChange={(e) => setDropHour(Number(e.target.value))}
                aria-label="Choose start time to drop block"
                style={{
                  backgroundColor: 'var(--bloom-surface)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="min-h-[38px] px-3 rounded-xl border text-xs font-medium"
              >
                {Array.from({ length: 28 }, (_, i) => 6 + i * 0.5).map((hr) => (
                  <option key={hr} value={hr}>
                    {formatHourLabel(hr)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleDropTrayItem(selectedTrayItem, dropDay, dropHour)}
                className="min-h-[38px] px-4 rounded-xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-xs font-semibold cursor-pointer"
              >
                Schedule it
              </button>
            </div>
          </div>
        )}
      </section>
      )}

      {/* Add Time Block Bar */}
      <form
        id="add-event-bar"
        onSubmit={handleAddBlock}
        className="bloom-glass-card rounded-3xl p-4 sm:p-5 space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <label className="sm:col-span-2 lg:col-span-5 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
              Block title
            </span>
            <input
              id="add-event-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Morning yoga, Deep work block..."
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border text-sm placeholder:opacity-55 focus:outline-none focus:border-[#4B8BF5]"
            />
          </label>

          <label className="lg:col-span-3 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
              Day
            </span>
            <select
              value={dayIndex}
              onChange={(e) => setDayIndex(Number(e.target.value))}
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1 w-full h-[44px] py-0 px-3 rounded-xl border text-sm leading-[42px] focus:outline-none"
            >
              {DAYS.map((d) => (
                <option key={d.index} value={d.index}>
                  {d.full}
                </option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
              Start time
            </span>
            <select
              value={startHour}
              onChange={(e) => setStartHour(Number(e.target.value))}
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1 w-full h-[44px] py-0 px-3 rounded-xl border text-sm leading-[42px] focus:outline-none"
            >
              {Array.from({ length: 30 }, (_, i) => 6 + i * 0.5).map((hr) => (
                <option key={hr} value={hr}>
                  {formatHourLabel(hr)}
                </option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
              Duration
            </span>
            <select
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1 w-full h-[44px] py-0 px-3 rounded-xl border text-sm leading-[42px] focus:outline-none"
            >
              {[0.5, 1, 1.5, 2, 2.5, 3, 4].map((dur) => (
                <option key={dur} value={dur}>
                  {dur} hr{dur > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>

          <div className="sm:col-span-2 lg:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {Object.entries(PASTEL_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-label={`Use ${theme.label} color`}
                  className={`w-6 h-6 rounded-full ${theme.dot} cursor-pointer transition-transform ${
                    color === key
                      ? 'ring-2 ring-offset-2 ring-offset-[var(--bloom-surface)] ring-[#6C9BF5] scale-110'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
            <button
              type="submit"
              style={{
                backgroundColor: 'var(--bloom-accent)',
                boxShadow: '0 4px 14px -4px var(--bloom-accent)',
              }}
              className="min-h-[42px] px-5 rounded-xl hover:brightness-110 text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add block</span>
            </button>
          </div>
        </div>
      </form>

      {/* Mobile / Day Vertical List (uses the starry indigo strip above — no duplicate 7-day picker!) */}
      <div className={calMode === 'day' ? 'space-y-4' : calMode === 'week' ? 'lg:hidden space-y-4' : 'hidden'}>
        <div
          style={{
            borderColor: 'var(--bloom-glass-border)',
            color: 'var(--bloom-text)',
          }}
          className="bloom-glass-card rounded-3xl p-4 space-y-2.5"
        >
          <h2 className="font-serif text-xl font-medium">
            {DAYS[mobileDay].full}
          </h2>
          {blocksForDay(mobileDay).length === 0 ? (
            <p
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-muted)',
              }}
              className="rounded-xl border border-dashed p-5 text-center text-sm"
            >
              Open day — add a block or tap a chip from the tray above.
            </p>
          ) : (
            blocksForDay(mobileDay).map((blk) => {
              const bs = blockPalette[blk.color] || blockPalette.sage;
              return (
                <div
                  key={blk.id}
                  style={{
                    backgroundColor: bs.bg,
                    borderColor: bs.border,
                  }}
                  className="rounded-xl border p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p style={{ color: bs.title }} className="text-sm font-semibold">{blk.title}</p>
                    <p style={{ color: bs.meta }} className="text-xs flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {formatHourLabel(blk.startHour)} –{' '}
                        {formatHourLabel(blk.startHour + blk.durationHours)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTimeBlock(blk.id)}
                    aria-label={`Delete ${blk.title}`}
                    style={{ color: bs.meta }}
                    className="w-10 h-10 rounded-xl bg-black/10 hover:bg-black/20 hover:text-red-500 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Desktop 7-Day Time-Blocking Grid */}
      <section
        style={{
          borderColor: 'var(--bloom-glass-border)',
          color: 'var(--bloom-text)',
        }}
        className={calMode === 'week' ? 'hidden lg:block bloom-glass-card rounded-3xl p-5 overflow-x-auto' : 'hidden'}
      >
        <div className="min-w-[820px]">
          <div
            style={{ borderColor: 'var(--bloom-border)' }}
            className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-2 pb-3 border-b"
          >
            <div
              style={{ color: 'var(--bloom-muted)' }}
              className="text-[11px] font-semibold uppercase tracking-wider self-end pb-1"
            >
              Time
            </div>
            {DAYS.map((day) => (
              <div
                key={day.index}
                style={{
                  backgroundColor: 'var(--bloom-surface-alt)',
                  borderColor: 'var(--bloom-border)',
                }}
                className="text-center rounded-xl py-2 border"
              >
                <span className="font-serif text-base font-medium">{day.short}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-2 mt-2">
            <div className="relative" style={{ height: `${timelineHeight}px` }}>
              {hoursList.slice(0, -1).map((hr) => (
                <div
                  key={hr}
                  className="absolute left-0 right-2 text-right text-[11px] font-medium -translate-y-2"
                  style={{ top: `${(hr - START_HOUR) * HOUR_HEIGHT}px`, color: 'var(--bloom-muted)' }}
                >
                  {formatHourLabel(hr).replace(':00 ', '')}
                </div>
              ))}
            </div>

            {DAYS.map((day) => (
              <div
                key={day.index}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  if (!dragTrayItem) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relY = Math.max(0, e.clientY - rect.top);
                  const rawHr = START_HOUR + relY / HOUR_HEIGHT;
                  const snappedHr = Math.max(
                    START_HOUR,
                    Math.min(END_HOUR - 1, Math.round(rawHr * 2) / 2)
                  );
                  handleDropTrayItem(dragTrayItem, day.index, snappedHr);
                  setDragTrayItem(null);
                }}
                style={{
                  height: `${timelineHeight}px`,
                  backgroundColor: 'var(--bloom-surface-alt)',
                  borderColor: dragTrayItem ? '#6C9BF5' : 'var(--bloom-border)',
                }}
                className={`relative rounded-xl border transition-colors ${
                  dragTrayItem ? 'border-dashed' : ''
                }`}
              >
                {hoursList.slice(1, -1).map((hr) => (
                  <div
                    key={hr}
                    className="absolute inset-x-0 border-t border-dashed"
                    style={{ top: `${(hr - START_HOUR) * HOUR_HEIGHT}px`, borderColor: 'var(--bloom-border)' }}
                  />
                ))}

                {blocksForDay(day.index).map((blk) => {
                  const bs = blockPalette[blk.color] || blockPalette.sage;
                  const top = Math.max(0, (blk.startHour - START_HOUR) * HOUR_HEIGHT);
                  const height = Math.max(30, blk.durationHours * HOUR_HEIGHT - 2);

                  return (
                    <div
                      key={blk.id}
                      style={{
                        top: `${top}px`,
                        height: `${height}px`,
                        backgroundColor: bs.bg,
                        borderColor: bs.border,
                      }}
                      className="group absolute inset-x-1 rounded-xl border p-2 overflow-hidden backdrop-blur-xs flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p style={{ color: bs.title }} className="text-xs font-semibold leading-tight line-clamp-2">
                          {blk.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => deleteTimeBlock(blk.id)}
                          aria-label={`Delete ${blk.title}`}
                          style={{ color: bs.meta }}
                          className="w-5 h-5 rounded-md bg-black/10 hover:text-red-500 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex items-center justify-center shrink-0 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      {height >= 44 && (
                        <p style={{ color: bs.meta }} className="text-[10px] font-medium truncate">
                          {formatHourLabel(blk.startHour)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
