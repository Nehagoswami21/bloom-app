import { useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Flame,
  HeartHandshake,
  HeartPulse,
  Moon,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import {
  getTodayKey,
  PASTEL_THEMES,
  shiftDateKey,
  SYMPTOM_OPTIONS,
  useBloom,
} from '../context/BloomContext';
import { analyzeDiaryDay } from '../utils/diaryCompanion';

const MOOD_EMOJI = {
  Rough: '😣',
  Low: '😕',
  Okay: '😐',
  Good: '🙂',
  Great: '😄',
};

function formatHumanDate(dateKey) {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function getRelativeDayLabel(dateKey, todayKey) {
  if (dateKey === todayKey) return 'Today';
  if (dateKey === shiftDateKey(todayKey, -1)) return 'Yesterday';
  return dateKey;
}

export default function DayMemoryModal() {
  const { data, memoryDate, openDayMemory, closeDayMemory } = useBloom();
  const today = getTodayKey();

  useEffect(() => {
    if (!memoryDate) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDayMemory();
    };
    const onAndroidBack = (e) => {
      e.preventDefault();
      closeDayMemory();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('bloom:android-back', onAndroidBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bloom:android-back', onAndroidBack);
    };
  }, [memoryDate, closeDayMemory]);

  if (!memoryDate) return null;

  const dateKey = memoryDate;
  const prevDate = shiftDateKey(dateKey, -1);
  const nextDate = shiftDateKey(dateKey, 1);
  const canGoNext = dateKey < today;

  const moodInfo = data.moodByDate?.[dateKey] || null;
  const sleepHours = data.sleepByDate?.[dateKey];
  const healthLog = data.healthByDate?.[dateKey] || null;
  const loggedSymptoms = Array.isArray(healthLog?.symptoms) ? healthLog.symptoms : [];
  const hasHealthLog =
    loggedSymptoms.length > 0 ||
    Boolean(healthLog?.temperature?.trim()) ||
    Boolean(healthLog?.notes?.trim());
  const waterGlasses = data.waterByDate?.[dateKey] ?? 0;
  const waterGoal = data.profile?.dailyWaterGoal || 8;
  const gratitude = (data.gratitudeByDate?.[dateKey] || []).filter((g) => g && g.trim());
  const topThree = data.topThreeByDate?.[dateKey] || [];
  const entries = (data.journalEntries || []).filter((e) => e.date === dateKey);
  const dayTasks = (data.tasks || []).filter((t) => t.dueDate === dateKey);
  const dayExpenses = (data.expenses || []).filter((e) => e.date === dateKey);
  const daySpent = dayExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const currencySym = data.profile?.currency === 'USD' ? '$' : '₹';

  const completedHabits = (data.habits || []).filter((h) =>
    (h.completedDates || []).includes(dateKey)
  );
  const completedSeedlings = (data.seedlings || []).filter((s) =>
    (s.checkedDates || []).includes(dateKey)
  );

  const hasAnyRecord =
    Boolean(moodInfo) ||
    typeof sleepHours === 'number' ||
    hasHealthLog ||
    waterGlasses > 0 ||
    gratitude.length > 0 ||
    topThree.length > 0 ||
    entries.length > 0 ||
    completedHabits.length > 0 ||
    completedSeedlings.length > 0 ||
    dayExpenses.length > 0 ||
    dayTasks.length > 0;

  const latestEntry = entries[0];
  const companion = analyzeDiaryDay({
    name: data.profile?.name,
    title: latestEntry?.title || '',
    content: latestEntry?.content || '',
    mood: moodInfo?.mood || latestEntry?.mood || 'Okay',
    energy: moodInfo?.energy ?? 6,
    sleepHours,
    waterGlasses,
    targetWater: waterGoal,
    habitsCompleted: completedHabits.length,
    totalHabits: (data.habits || []).length,
    gratitudeList: gratitude,
    healthLog,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-memory-heading"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-5 pt-8 sm:pt-5 overflow-y-auto"
      onClick={closeDayMemory}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-2xl space-y-5 text-[#F3F4F6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar with Date Navigator (< Prev | Date | Next >) */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#4B8BF5]/15 border border-[#4B8BF5]/30 text-[#9EC4EE] text-[11px] font-semibold">
                {getRelativeDayLabel(dateKey, today)}
              </span>
              <span className="text-xs text-[#9CA3AF]">Day Memory Snapshot</span>
            </div>
            <h2
              id="day-memory-heading"
              className="font-serif text-xl sm:text-2xl font-medium text-[#F9FAFB] mt-1"
            >
              {formatHumanDate(dateKey)}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeDayMemory}
            aria-label="Close day memory"
            className="w-9 h-9 rounded-xl bg-white/[0.06] hover:bg-white/12 flex items-center justify-center text-[#9CA3AF] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Date Stepping Bar + Quick Date Picker */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#141518] border border-[#2A2D35] p-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openDayMemory(prevDate)}
              className="min-h-[36px] px-3 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs font-medium text-[#F3F4F6] flex items-center gap-1 cursor-pointer hover:opacity-90"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev day</span>
            </button>
            <button
              type="button"
              onClick={() => canGoNext && openDayMemory(nextDate)}
              disabled={!canGoNext}
              className="min-h-[36px] px-3 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs font-medium text-[#F3F4F6] flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              <span>Next day</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <input
              type="date"
              max={today}
              value={dateKey}
              onChange={(e) => e.target.value && openDayMemory(e.target.value)}
              aria-label="Jump to any date"
              className="min-h-[34px] px-2.5 rounded-xl bg-[#1B1D22] border border-[#2A2D35] text-xs text-[#F3F4F6]"
            />
          </div>
        </div>

        {!hasAnyRecord ? (
          <div className="rounded-2xl bg-[#141518] border border-dashed border-[#2A2D35] p-8 text-center space-y-1.5">
            <Sparkles className="w-6 h-6 mx-auto text-[#9CA3AF]" />
            <p className="font-serif text-lg text-[#F3F4F6]">Quiet day in the archive</p>
            <p className="text-xs text-[#9CA3AF]">
              Nothing was logged on {formatHumanDate(dateKey)}—use &ldquo;Prev day&rdquo; or pick a date above to revisit another day.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Row 1: Mood, Energy, Sleep, Water */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Mood
                </span>
                <p className="font-serif text-lg font-medium text-[#F9FAFB] mt-1 flex items-center gap-1.5">
                  {moodInfo?.mood ? (
                    <>
                      <span>{MOOD_EMOJI[moodInfo.mood] || '🙂'}</span>
                      <span>{moodInfo.mood}</span>
                    </>
                  ) : (
                    <span className="text-xs text-[#9CA3AF]">Not logged</span>
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Energy
                </span>
                <p className="font-serif text-lg font-medium text-[#F9FAFB] mt-1 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#F59E0B]" />
                  <span>{moodInfo?.energy ? `${moodInfo.energy}/10` : '—'}</span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Sleep
                </span>
                <p className="font-serif text-lg font-medium text-[#F9FAFB] mt-1 flex items-center gap-1.5">
                  <Moon className="w-4 h-4 text-[#9EC4EE]" />
                  <span>{typeof sleepHours === 'number' ? `${sleepHours}h` : '—'}</span>
                </p>
              </div>

              <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-3.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Water
                </span>
                <p className="font-serif text-lg font-medium text-[#F9FAFB] mt-1 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-[#6CA7E8]" />
                  <span>
                    {waterGlasses}/{waterGoal}
                  </span>
                </p>
              </div>
            </div>

            {/* Row 1.5: Body & Health Log (if recorded) */}
            {hasHealthLog && (
              <div className="rounded-2xl bg-[#E58D9D]/10 border border-[#E58D9D]/30 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2A3B2] flex items-center gap-1.5">
                    <HeartPulse className="w-3.5 h-3.5" />
                    <span>Body &amp; Health</span>
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    {healthLog?.severity && (
                      <span className="px-2 py-0.5 rounded-full bg-[#141518]/70 border border-[#E58D9D]/30 text-[#FCE7F3] capitalize">
                        {healthLog.severity}
                      </span>
                    )}
                    {healthLog?.temperature?.trim() && (
                      <span className="px-2 py-0.5 rounded-full bg-[#141518]/70 border border-[#E58D9D]/30 text-[#FDE68A]">
                        {healthLog.temperature.trim()}
                      </span>
                    )}
                  </div>
                </div>
                {loggedSymptoms.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {loggedSymptoms.map((id) => {
                      const opt = SYMPTOM_OPTIONS.find((s) => s.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#141518]/80 border border-[#E58D9D]/35 text-[#FCE7F3]"
                        >
                          <span>{opt?.emoji || '🩹'}</span>
                          <span>{opt?.label || id}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
                {healthLog?.notes?.trim() && (
                  <p className="text-xs text-[#E5E7EB] leading-relaxed">{healthLog.notes.trim()}</p>
                )}
              </div>
            )}

            {/* Row 2: Habits & Seedlings completed */}
            <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  Habits in bloom that day ({completedHabits.length}/{(data.habits || []).length})
                </h3>
              </div>
              {completedHabits.length === 0 && completedSeedlings.length === 0 ? (
                <p className="text-xs text-[#9CA3AF]">No habits checked off on this date.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {completedHabits.map((h) => {
                    const theme = PASTEL_THEMES[h.color] || PASTEL_THEMES.sage;
                    return (
                      <span
                        key={h.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[#2A2D35] bg-[#1B1D22]"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: theme.accent }}
                        />
                        {h.title}
                      </span>
                    );
                  })}
                  {completedSeedlings.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-[#5B8A68]/40 bg-[#5B8A68]/15"
                    >
                      🌱 {s.title}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Row 3: Top 3 Priorities + Spending */}
            {(topThree.length > 0 || dayExpenses.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {topThree.length > 0 && (
                  <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                      Top 3 priorities
                    </h3>
                    <ul className="space-y-1.5">
                      {topThree.map((item) => (
                        <li key={item.id} className="flex items-center gap-2 text-xs">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              item.completed
                                ? 'bg-[#5B8A68] text-white'
                                : 'border border-[#4B5563]'
                            }`}
                          >
                            {item.completed && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span className={item.completed ? 'line-through text-[#9CA3AF]' : ''}>
                            {item.title}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {dayExpenses.length > 0 && (
                  <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5" />
                        Spending
                      </h3>
                      <span className="text-xs font-semibold text-[#F3F4F6] tabular-nums">
                        {currencySym}
                        {daySpent.toFixed(0)}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {dayExpenses.slice(0, 4).map((e) => (
                        <li key={e.id} className="flex items-center justify-between text-xs text-[#9CA3AF]">
                          <span className="truncate">{e.title}</span>
                          <span className="tabular-nums">
                            {currencySym}
                            {e.amount}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Row 4: Dear Diary & Three Good Things from That Day */}
            {(entries.length > 0 || gratitude.length > 0) && (
              <div className="diary-sheet rounded-2xl border border-[#DFD2BD] p-4 sm:p-5 space-y-3">
                {entries.map((entry) => (
                  <div key={entry.id} className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#6B645B]">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{entry.title || 'Diary entry'}</span>
                    </div>
                    <p className="text-sm text-[#1E2028] leading-relaxed whitespace-pre-line">
                      {entry.content}
                    </p>
                  </div>
                ))}

                {gratitude.length > 0 && (
                  <div className="pt-2 border-t border-[#1E2028]/12 space-y-1">
                    <p className="text-xs font-semibold text-[#6B645B]">Three good things</p>
                    <ul className="space-y-1 text-xs text-[#1E2028]">
                      {gratitude.map((g, i) => (
                        <li key={i} className="flex items-baseline gap-2">
                          <span className="text-[#D97B5E]">•</span>
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Row 5: Empathetic Reflection for That Day */}
            <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E58D9D]">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Looking back at that day · {companion.toneLabel}</span>
              </div>
              <p className="text-xs text-[#D1D5DB] leading-relaxed">{companion.whatStoodOut}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
