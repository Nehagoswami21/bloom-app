import { useState } from 'react';
import { CalendarDays, Clock, Inbox, Plus, Trash2, X } from 'lucide-react';
import { PASTEL_THEMES, useBloom } from '../context/BloomContext';

const DAYS = [
  { index: 0, short: 'Mon', full: 'Monday' },
  { index: 1, short: 'Tue', full: 'Tuesday' },
  { index: 2, short: 'Wed', full: 'Wednesday' },
  { index: 3, short: 'Thu', full: 'Thursday' },
  { index: 4, short: 'Fri', full: 'Friday' },
  { index: 5, short: 'Sat', full: 'Saturday' },
  { index: 6, short: 'Sun', full: 'Sunday' },
];

const DARK_BLOCK_STYLES = {
  sage: {
    card: 'bg-[#6F9277]/22 border-[#6F9277]/45',
    title: 'text-[#D6F0DC]',
    meta: 'text-[#A3C9AC]',
    chip: 'bg-[#6F9277]/20 border-[#6F9277]/40 text-[#D6F0DC] hover:bg-[#6F9277]/30',
  },
  blush: {
    card: 'bg-[#E58D9D]/20 border-[#E58D9D]/45',
    title: 'text-[#FCD7DF]',
    meta: 'text-[#E8B1BC]',
    chip: 'bg-[#E58D9D]/20 border-[#E58D9D]/40 text-[#FCD7DF] hover:bg-[#E58D9D]/30',
  },
  butter: {
    card: 'bg-[#E5B85C]/20 border-[#E5B85C]/45',
    title: 'text-[#FCEAB8]',
    meta: 'text-[#DFC484]',
    chip: 'bg-[#E5B85C]/20 border-[#E5B85C]/40 text-[#FCEAB8] hover:bg-[#E5B85C]/30',
  },
  lavender: {
    card: 'bg-[#9E88DC]/22 border-[#9E88DC]/45',
    title: 'text-[#E4DCFC]',
    meta: 'text-[#BDB0E6]',
    chip: 'bg-[#9E88DC]/20 border-[#9E88DC]/40 text-[#E4DCFC] hover:bg-[#9E88DC]/30',
  },
  sky: {
    card: 'bg-[#6CA7E8]/22 border-[#6CA7E8]/45',
    title: 'text-[#CFE6FD]',
    meta: 'text-[#9EC4EE]',
    chip: 'bg-[#6CA7E8]/20 border-[#6CA7E8]/40 text-[#CFE6FD] hover:bg-[#6CA7E8]/30',
  },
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

  const jsDay = new Date().getDay();
  const initialDayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const [mobileDay, setMobileDay] = useState(initialDayIdx);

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
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#9CA3AF] font-medium">
            Weekly Rhythm
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-1">
            Time-Blocking Schedule
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#1B1D22] border border-[#2A2D35] text-xs font-semibold text-[#D6F0DC] self-start sm:self-auto">
          <CalendarDays className="w-4 h-4 text-[#8EB597]" />
          <span>{data.timeBlocks.length} blocks planned</span>
        </div>
      </header>

      {/* Unscheduled Tray: Dark surface (#1E2028 with #2E323E border) */}
      <section className="rounded-2xl bg-[#1E2028] border border-[#2E323E] p-4 sm:p-5 shadow-bloom space-y-3 text-[#F3F4F6]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 text-[#E5B85C]" />
            <h2 className="font-serif text-lg sm:text-xl font-medium text-[#F9FAFB]">
              Things that never make it in
            </h2>
            <span className="text-xs text-[#9CA3AF] hidden sm:inline">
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
              className="w-32 sm:w-40 min-h-[36px] px-3 rounded-xl bg-[#141518] border border-[#2E323E] text-xs text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#6C9BF5]"
            />
            <select
              value={newTrayHours}
              onChange={(e) => setNewTrayHours(Number(e.target.value))}
              aria-label="New unscheduled chip hours"
              className="min-h-[36px] px-2 rounded-xl bg-[#141518] border border-[#2E323E] text-xs text-[#F3F4F6]"
            >
              {[0.5, 1, 1.5, 2, 3].map((h) => (
                <option key={h} value={h}>
                  {h}h
                </option>
              ))}
            </select>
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
            const blockStyle = DARK_BLOCK_STYLES[item.color] || DARK_BLOCK_STYLES.sage;
            const isSelected = selectedTrayId === item.id;
            return (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragTrayItem(item)}
                onDragEnd={() => setDragTrayItem(null)}
                className={`inline-flex items-center gap-1 rounded-full border pl-3 pr-1.5 py-1 transition-all cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? 'bg-[#4B8BF5] text-white border-[#4B8BF5]'
                    : blockStyle.chip
                }`}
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
                  className="w-5 h-5 rounded-full hover:bg-white/15 flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>

        {selectedTrayItem && (
          <div className="rounded-xl bg-[#141518] border border-[#2E323E] p-3 flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs font-semibold text-[#E5E7EB]">
              Drop &ldquo;{selectedTrayItem.title}&rdquo; ({selectedTrayItem.durationHours}h) into:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={dropDay}
                onChange={(e) => setDropDay(Number(e.target.value))}
                aria-label="Choose day to drop block"
                className="min-h-[38px] px-3 rounded-xl bg-[#1E2028] border border-[#2E323E] text-xs font-medium text-[#F3F4F6]"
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
                className="min-h-[38px] px-3 rounded-xl bg-[#1E2028] border border-[#2E323E] text-xs font-medium text-[#F3F4F6]"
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

      {/* Add Time Block Bar */}
      <form
        onSubmit={handleAddBlock}
        className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 sm:p-5 shadow-bloom space-y-3 text-[#F3F4F6]"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <label className="lg:col-span-4 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Block title
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Morning yoga, Deep work block..."
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none focus:border-[#4B8BF5]"
            />
          </label>

          <label className="lg:col-span-2 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Day
            </span>
            <select
              value={dayIndex}
              onChange={(e) => setDayIndex(Number(e.target.value))}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none"
            >
              {DAYS.map((d) => (
                <option key={d.index} value={d.index}>
                  {d.full}
                </option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Start time
            </span>
            <select
              value={startHour}
              onChange={(e) => setStartHour(Number(e.target.value))}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none"
            >
              {Array.from({ length: 30 }, (_, i) => 6 + i * 0.5).map((hr) => (
                <option key={hr} value={hr}>
                  {formatHourLabel(hr)}
                </option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2 block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Duration
            </span>
            <select
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none"
            >
              {[0.5, 1, 1.5, 2, 2.5, 3, 4].map((dur) => (
                <option key={dur} value={dur}>
                  {dur} hr{dur > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>

          <div className="lg:col-span-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {Object.entries(PASTEL_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-label={`Use ${theme.label} color`}
                  className={`w-6 h-6 rounded-full ${theme.dot} cursor-pointer transition-transform ${
                    color === key
                      ? 'ring-2 ring-offset-2 ring-offset-[#1B1D22] ring-[#6C9BF5] scale-110'
                      : 'opacity-70'
                  }`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Mobile Day Selector & Vertical List */}
      <div className="lg:hidden space-y-4">
        <div className="grid grid-cols-7 gap-1.5">
          {DAYS.map((day) => {
            const count = blocksForDay(day.index).length;
            const active = mobileDay === day.index;
            return (
              <button
                key={day.index}
                type="button"
                onClick={() => {
                  setMobileDay(day.index);
                  setDayIndex(day.index);
                }}
                className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4B8BF5] border-[#4B8BF5] text-white font-semibold'
                    : 'bg-[#1B1D22] border-[#2A2D35] text-[#9CA3AF]'
                }`}
              >
                <span className="text-xs">{day.short}</span>
                {count > 0 && <span className="w-1.5 h-1.5 rounded-full bg-[#6C9BF5] mt-1" />}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-4 shadow-bloom space-y-2.5 text-[#F3F4F6]">
          <h2 className="font-serif text-xl font-medium text-[#F9FAFB]">
            {DAYS[mobileDay].full}
          </h2>
          {blocksForDay(mobileDay).length === 0 ? (
            <p className="rounded-xl bg-[#141518] border border-dashed border-[#2A2D35] p-5 text-center text-sm text-[#9CA3AF]">
              Open day — add a block or tap a chip from the tray above.
            </p>
          ) : (
            blocksForDay(mobileDay).map((blk) => {
              const blockStyle = DARK_BLOCK_STYLES[blk.color] || DARK_BLOCK_STYLES.sage;
              return (
                <div
                  key={blk.id}
                  className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${blockStyle.card}`}
                >
                  <div>
                    <p className={`text-sm font-semibold ${blockStyle.title}`}>{blk.title}</p>
                    <p className={`text-xs flex items-center gap-1 mt-0.5 ${blockStyle.meta}`}>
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
                    className="w-10 h-10 rounded-xl bg-black/25 hover:bg-black/40 text-white/75 hover:text-red-300 flex items-center justify-center cursor-pointer"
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
      <section className="hidden lg:block rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom overflow-x-auto text-[#F3F4F6]">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-2 pb-3 border-b border-[#2A2D35]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] self-end pb-1">
              Time
            </div>
            {DAYS.map((day) => (
              <div
                key={day.index}
                className="text-center rounded-xl bg-[#141518] py-2 border border-[#262932]"
              >
                <span className="font-serif text-base font-medium text-[#F3F4F6]">{day.short}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-2 mt-2">
            <div className="relative" style={{ height: `${timelineHeight}px` }}>
              {hoursList.slice(0, -1).map((hr) => (
                <div
                  key={hr}
                  className="absolute left-0 right-2 text-right text-[11px] font-medium text-[#6B7280] -translate-y-2"
                  style={{ top: `${(hr - START_HOUR) * HOUR_HEIGHT}px` }}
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
                className={`relative rounded-xl bg-[#15171C] border transition-colors ${
                  dragTrayItem ? 'border-dashed border-[#6C9BF5]' : 'border-[#242731]'
                }`}
                style={{ height: `${timelineHeight}px` }}
              >
                {hoursList.slice(1, -1).map((hr) => (
                  <div
                    key={hr}
                    className="absolute inset-x-0 border-t border-dashed border-[#242731]"
                    style={{ top: `${(hr - START_HOUR) * HOUR_HEIGHT}px` }}
                  />
                ))}

                {blocksForDay(day.index).map((blk) => {
                  const blockStyle = DARK_BLOCK_STYLES[blk.color] || DARK_BLOCK_STYLES.sage;
                  const top = Math.max(0, (blk.startHour - START_HOUR) * HOUR_HEIGHT);
                  const height = Math.max(30, blk.durationHours * HOUR_HEIGHT - 2);

                  return (
                    <div
                      key={blk.id}
                      style={{ top: `${top}px`, height: `${height}px` }}
                      className={`group absolute inset-x-1 rounded-xl border p-2 overflow-hidden backdrop-blur-xs flex flex-col justify-between ${blockStyle.card}`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <p className={`text-xs font-semibold leading-tight line-clamp-2 ${blockStyle.title}`}>
                          {blk.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => deleteTimeBlock(blk.id)}
                          aria-label={`Delete ${blk.title}`}
                          className="w-5 h-5 rounded-md bg-black/30 text-white/75 hover:text-red-300 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex items-center justify-center shrink-0 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      {height >= 44 && (
                        <p className={`text-[10px] font-medium truncate ${blockStyle.meta}`}>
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
