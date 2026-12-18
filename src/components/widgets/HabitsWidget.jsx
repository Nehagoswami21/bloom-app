import { useState } from 'react';
import { Plus, Sprout, X } from 'lucide-react';
import { getTodayKey, PASTEL_THEMES, useBloom } from '../../context/BloomContext';
import HabitCard from './HabitCard';

export default function HabitsWidget() {
  const { data, addHabit, deleteHabit } = useBloom();
  const [showAdd, setShowAdd] = useState(false);
  const [habitTitle, setHabitTitle] = useState('');
  const [habitColor, setHabitColor] = useState('sage');

  const today = getTodayKey();
  const completedToday = data.habits.filter((h) => h.completedDates.includes(today)).length;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    addHabit(habitTitle, habitColor);
    setHabitTitle('');
    setShowAdd(false);
  };

  return (
    <section className="rounded-3xl bg-[#F4F7F2] border border-[#DCE6D8] p-5 sm:p-6 shadow-bloom flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-[#5D8165]" />
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#2A3A2E]">
              Daily Habits
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5A6E5E] mt-0.5">
            {completedToday} of {data.habits.length} sprouted today — tap any card to bloom
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          aria-label={showAdd ? 'Close add habit form' : 'Add daily habit'}
          className="min-h-[42px] px-3.5 rounded-2xl bg-white/85 hover:bg-white border border-[#D4E1CF] text-xs font-semibold text-[#3F5945] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAdd ? 'Close' : 'Add Habit'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="p-4 rounded-2xl bg-white/90 border border-[#D7E3D2] space-y-3"
        >
          <input
            type="text"
            value={habitTitle}
            onChange={(e) => setHabitTitle(e.target.value)}
            placeholder="e.g., Herbal tea after lunch"
            aria-label="New habit name"
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] border border-[#E4DDD2] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#9AB896]"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {Object.entries(PASTEL_THEMES).map(([key, theme]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setHabitColor(key)}
                  aria-label={`Select ${theme.label} color`}
                  className={`w-7 h-7 rounded-full ${theme.dot} transition-transform cursor-pointer ${
                    habitColor === key ? 'ring-2 ring-offset-2 ring-[#49654F] scale-110' : 'opacity-70'
                  }`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-xl bg-[#55745C] hover:bg-[#47634D] text-white text-xs font-semibold cursor-pointer"
            >
              Add habit
            </button>
          </div>
        </form>
      )}

      {data.habits.length === 0 ? (
        <div className="rounded-2xl bg-white/65 border border-dashed border-[#CBD9C6] p-6 text-center text-sm text-[#5E7062]">
          Add small rituals you want to nurture daily.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.habits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} onDelete={deleteHabit} />
          ))}
        </div>
      )}
    </section>
  );
}
