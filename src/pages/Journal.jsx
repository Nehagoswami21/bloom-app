import { useMemo, useState } from 'react';
import { BookOpen, Coffee, Feather, HeartHandshake, History, Search, Smile, Sparkles, Sun, Trash2 } from 'lucide-react';
import { formatDateKey, getTodayKey, shiftDateKey, useBloom } from '../context/BloomContext';
import { analyzeDiaryDay } from '../utils/diaryCompanion';

const MOOD_FACES = [
  { id: 'Rough', emoji: '😣', label: 'Rough', dotColor: '#E58D89' },
  { id: 'Low', emoji: '😕', label: 'Low', dotColor: '#8CA3BF' },
  { id: 'Okay', emoji: '😐', label: 'Okay', dotColor: '#E5C56B' },
  { id: 'Good', emoji: '🙂', label: 'Good', dotColor: '#7BB38A' },
  { id: 'Great', emoji: '😄', label: 'Great', dotColor: '#4FA87B' },
];

const MOOD_DOT_MAP = Object.fromEntries(MOOD_FACES.map((m) => [m.id, m.dotColor]));

export default function Journal() {
  const {
    data,
    setMoodForDate,
    setGratitudeSlot,
    addJournalEntry,
    deleteJournalEntry,
    openDayMemory,
  } = useBloom();

  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  const todayState = data.moodByDate[today] || { mood: 'Good', energy: 7 };
  const todayMood = todayState.mood || 'Good';
  const energy = todayState.energy ?? 7;
  const gratitudeSlots = data.gratitudeByDate[today] || ['', '', ''];

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [search, setSearch] = useState('');
  const [supportIntent, setSupportIntent] = useState('auto'); // 'auto' | 'listen' | 'clarity' | 'step'

  const latestTodayEntry = useMemo(
    () => (data.journalEntries || []).find((e) => e.date === today),
    [data.journalEntries, today]
  );

  const companionNote = useMemo(() => {
    const habitsCompleted = (data.habits || []).filter((h) =>
      (h.completedDates || []).includes(today)
    ).length;
    return analyzeDiaryDay({
      name: data.profile?.name,
      title: title.trim() ? title : latestTodayEntry?.title || '',
      content: content.trim() ? content : latestTodayEntry?.content || '',
      mood: todayMood,
      energy,
      sleepHours: data.sleepByDate?.[today],
      waterGlasses: data.waterByDate?.[today] || 0,
      targetWater: data.profile?.dailyWaterGoal || 8,
      habitsCompleted,
      totalHabits: (data.habits || []).length,
      gratitudeList: gratitudeSlots,
      healthLog: data.healthByDate?.[today] || null,
      supportIntent,
      accountType: data.profile?.accountType || 'personal',
    });
  }, [
    data.profile?.name,
    data.profile?.dailyWaterGoal,
    data.profile?.accountType,
    data.habits,
    data.sleepByDate,
    data.waterByDate,
    data.healthByDate,
    today,
    title,
    content,
    latestTodayEntry,
    todayMood,
    energy,
    gratitudeSlots,
    supportIntent,
  ]);

  const monthInfo = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthName = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysCount; d += 1) {
      const key = formatDateKey(new Date(year, month, d));
      cells.push({
        day: d,
        key,
        mood: data.moodByDate[key]?.mood || null,
      });
    }
    return { monthName, cells };
  }, [data.moodByDate]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.journalEntries;
    return data.journalEntries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        (e.mood || '').toLowerCase().includes(q)
    );
  }, [data.journalEntries, search]);

  const handleSaveEntry = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    addJournalEntry({
      title,
      content,
      mood: todayMood,
      date: today,
    });
    setTitle('');
    setContent('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-7 max-w-5xl mx-auto">
      {/* Header + Top Centered 5 Mood Emoji Row */}
      <header className="text-center space-y-5 pt-1">
        <div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <p className="text-xs uppercase tracking-[0.16em] text-[#9CA3AF] font-medium">
              Daily Journal
            </p>
            <button
              type="button"
              onClick={() => openDayMemory(yesterday)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B1D22] border border-[#2A2D35] text-[11px] font-semibold text-[#9EC4EE] hover:border-[#4B8BF5]/50 cursor-pointer transition-colors"
            >
              <History className="w-3 h-3" />
              <span>Revisit yesterday</span>
            </button>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-1">
            Go on. How was it, really?
          </h1>
        </div>

        <div
          role="radiogroup"
          aria-label="How was your day"
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-5"
        >
          {MOOD_FACES.map((item) => {
            const isSelected = todayMood === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setMoodForDate(today, item.id, energy)}
                className={`group flex flex-col items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border transition-all cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-[#FBBF24]/15 border-[#FBBF24]/55 scale-105 shadow-sm'
                    : 'bg-white/[0.03] border-transparent opacity-75 hover:opacity-100 hover:bg-white/[0.06]'
                }`}
              >
                <span className="text-2xl sm:text-3xl leading-none" role="img" aria-hidden="true">
                  {item.emoji}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isSelected ? 'text-[#FDE68A]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Warm-Cream Diary Sheet (#FAF5EB with dark charcoal ink #1E2028) */}
      <section className="diary-sheet rounded-3xl border border-[#E5DAC8] shadow-bloom p-6 sm:p-8 md:p-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Dear diary with ruled horizontal notebook lines */}
          <form onSubmit={handleSaveEntry} className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2 border-b border-[#1E2028]/15 pb-2.5">
                <h2 className="font-serif text-2xl sm:text-[26px] font-medium text-[#1E2028]">
                  Dear diary
                </h2>
                <span className="text-xs font-medium text-[#6B645B]">
                  Feeling {todayMood.toLowerCase()} today
                </span>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional heading for this page..."
                aria-label="Diary entry title"
                className="diary-input w-full h-9 bg-transparent border-b border-[#1E2028]/15 text-sm font-semibold text-[#1E2028] placeholder:text-[#8E8579] focus:outline-none focus:border-[#1E2028]/45"
              />

              <textarea
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="One line is plenty."
                aria-label="Dear diary writing space"
                className="diary-input diary-ruled w-full bg-transparent text-[15px] text-[#1E2028] placeholder:text-[#8E8579] resize-y focus:outline-none pt-0.5"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1E2028]/12">
              <p className="text-xs text-[#726A60]">
                Saved privately in your browser&apos;s localStorage.
              </p>

              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#1E2028] hover:bg-[#323644] text-[#FAF5EB] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                {savedNotice ? 'Saved to diary ✓' : 'Save entry'}
              </button>
            </div>
          </form>

          {/* Right Column: Three good things (top) + Your month circular mood dots (bottom) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-7 lg:border-l lg:border-[#1E2028]/12 lg:pl-8">
            {/* Three good things */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1E2028]">
                  Three good things
                </h2>
                <Sparkles className="w-4 h-4 text-[#C2843C]" aria-hidden="true" />
              </div>

              <ul className="space-y-2.5">
                {[0, 1, 2].map((slotIdx) => (
                  <li key={slotIdx} className="flex items-center gap-3 border-b border-[#1E2028]/14 pb-1.5">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-[#D97B5E] shrink-0"
                    />
                    <input
                      type="text"
                      value={gratitudeSlots[slotIdx] || ''}
                      onChange={(e) => setGratitudeSlot(today, slotIdx, e.target.value)}
                      placeholder={`Good thing #${slotIdx + 1}...`}
                      aria-label={`Good thing number ${slotIdx + 1}`}
                      className="diary-input w-full bg-transparent text-sm text-[#1E2028] placeholder:text-[#8E8579] focus:outline-none py-1"
                    />
                  </li>
                ))}
              </ul>
            </div>

            {/* Your month circular mood-colored dots */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl font-medium text-[#1E2028]">Your month</h2>
                <span className="text-xs font-medium text-[#726A60]">{monthInfo.monthName}</span>
              </div>

              <div className="grid grid-cols-7 gap-y-2.5 gap-x-1.5">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div
                    key={i}
                    className="text-center text-[10px] font-semibold text-[#8E8579] pb-0.5"
                  >
                    {d}
                  </div>
                ))}

                {monthInfo.cells.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} className="h-8" />;
                  const isToday = cell.key === today;
                  const dotColor = cell.mood ? MOOD_DOT_MAP[cell.mood] || '#7BB38A' : null;

                  return (
                    <div key={cell.key} className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => openDayMemory(cell.key)}
                        title={
                          cell.mood
                            ? `${cell.key}: ${cell.mood} (tap to revisit day)`
                            : `${cell.key}: tap to revisit day`
                        }
                        style={{
                          backgroundColor: dotColor || 'rgba(30, 32, 40, 0.08)',
                        }}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] font-semibold transition-transform hover:scale-110 cursor-pointer ${
                          dotColor ? 'text-[#1E2028]' : 'text-[#726A60]'
                        } ${isToday ? 'ring-2 ring-[#1E2028] ring-offset-2 ring-offset-[#FAF5EB]' : ''}`}
                      >
                        {cell.day}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Minimal Legend */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
                {MOOD_FACES.map((m) => (
                  <span key={m.id} className="inline-flex items-center gap-1.5 text-[11px] text-[#5D564E]">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: m.dotColor }}
                    />
                    {m.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Empathetic Offline Companion: Reflection, What Could Have Helped & Gentle Recommendation */}
      <section className="rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-4 text-[#F3F4F6]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#E58D9D]/15 border border-[#E58D9D]/25 text-[#E58D9D] flex items-center justify-center shrink-0">
              <HeartHandshake className="w-4.5 h-4.5" />
            </span>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB]">
                {companionNote.toneLabel}
              </h2>
              <p className="text-xs text-[#9CA3AF]">
                Tailored to what you wrote · 100% private on-device
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="What kind of support would feel good right now"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#141518] border border-[#2A2D35] p-1 self-start sm:self-auto"
          >
            {[
              { id: 'auto', label: 'Balanced' },
              { id: 'listen', label: 'Just listen' },
              { id: 'clarity', label: 'Gentle clarity' },
              { id: 'step', label: 'Next step' },
            ].map((mode) => {
              const active = supportIntent === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSupportIntent(mode.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#4B8BF5] text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <article className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9EC4EE]">
              <Feather className="w-3.5 h-3.5" />
              <span>What stood out today</span>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#D1D5DB]">
              {companionNote.whatStoodOut}
            </p>
          </article>

          <article className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F4B97B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>What could have helped</span>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#D1D5DB]">
              {companionNote.whatCouldHaveHelped}
            </p>
          </article>

          <article className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7ED493]">
              <Sun className="w-3.5 h-3.5" />
              <span>Gentle next step</span>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#D1D5DB]">
              {companionNote.gentleNextStep}
            </p>
          </article>
        </div>

        {/* Daily Smile & Encouragement Ribbon */}
        {companionNote.cheerNote && (
          <div className="rounded-2xl bg-[#FBBF24]/10 border border-[#FBBF24]/30 px-4 py-3 flex items-start gap-3">
            <span className="w-8 h-8 rounded-xl bg-[#FBBF24]/20 text-[#FDE68A] flex items-center justify-center shrink-0 mt-0.5">
              <Smile className="w-4 h-4" />
            </span>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#F3F4F6]">
              {companionNote.cheerNote}
            </p>
          </div>
        )}

        {/* Daily Botanical Tea & Ritual Pairing */}
        {companionNote.botanicalRitual && (
          <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${companionNote.botanicalRitual.accent}1A`,
                  borderColor: `${companionNote.botanicalRitual.accent}40`,
                  color: companionNote.botanicalRitual.accent,
                }}
              >
                <Coffee className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xs font-semibold text-[#F3F4F6]">
                    Botanical Pairing: {companionNote.botanicalRitual.name}
                  </span>
                  <span className="text-[11px] italic font-serif text-[#9CA3AF]">
                    {companionNote.botanicalRitual.latin}
                  </span>
                </div>
                <p className="text-xs text-[#D1D5DB] mt-0.5 leading-relaxed">
                  {companionNote.botanicalRitual.cue}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Past Reflections */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-medium text-[#F3F4F6]">Past Reflections</h2>
          <div className="relative sm:w-80">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search entries or moods..."
              aria-label="Search journal entries"
              className="w-full min-h-[44px] pl-11 pr-4 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#6C9BF5]"
            />
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="rounded-2xl bg-[#1B1D22] border border-dashed border-[#2A2D35] p-8 text-center text-[#F3F4F6]">
            <BookOpen className="w-6 h-6 mx-auto mb-2 text-[#E58D9D]" />
            <p className="font-serif text-lg">No journal entries yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 shadow-bloom text-[#F3F4F6]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-[#9CA3AF]">{entry.date}</span>
                      {entry.mood && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E58D9D]/15 border border-[#E58D9D]/25 text-[#FCD7DF] text-[11px] font-semibold">
                          {entry.mood}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-medium text-[#FAF8F5]">{entry.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteJournalEntry(entry.id)}
                    aria-label={`Delete entry ${entry.title}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-[#9CA3AF] hover:text-red-400 hover:bg-white/5 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-2.5 text-sm text-[#D1D5DB] leading-relaxed whitespace-pre-line">
                  {entry.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
