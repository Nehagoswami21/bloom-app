import { useState } from 'react';
import { Heart, Plus, Sparkles, X } from 'lucide-react';
import { getTodayKey, useBloom } from '../../context/BloomContext';

export default function GratitudeWidget() {
  const { data, addGratitudeItem, removeGratitudeItem } = useBloom();
  const [entry, setEntry] = useState('');

  const today = getTodayKey();
  const items = data.gratitudeByDate[today] || [];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!entry.trim()) return;
    addGratitudeItem(today, entry);
    setEntry('');
  };

  return (
    <section className="rounded-3xl bg-[#FDF6E3] border border-[#F2E4C2] p-5 sm:p-6 shadow-bloom flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#3F341D]">
              Small Joys
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6740] mt-0.5">
              Note moments of gratitude or tiny wins
            </p>
          </div>
          <span className="w-10 h-10 rounded-2xl bg-white/80 flex items-center justify-center text-[#C49231]">
            <Heart className="w-5 h-5" />
          </span>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2 mb-3">
          <input
            type="text"
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            placeholder="I'm grateful for..."
            aria-label="Add gratitude note"
            className="flex-1 min-h-[44px] px-3.5 rounded-2xl bg-white/85 border border-[#EDE0BE] text-sm text-[#3A301B] placeholder:text-[#A4926B] focus:outline-none focus:ring-2 focus:ring-[#DFC88B]"
          />
          <button
            type="submit"
            aria-label="Save gratitude note"
            className="min-h-[44px] min-w-[44px] px-3.5 rounded-2xl bg-[#C99B3B] hover:bg-[#B4882E] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <ul className="space-y-2">
          {items.length === 0 ? (
            <li className="rounded-2xl bg-white/60 border border-dashed border-[#E8D8B0] p-4 text-xs sm:text-sm text-[#86734C] text-center">
              What brought a quiet smile today?
            </li>
          ) : (
            items.map((text, idx) => (
              <li
                key={`${idx}-${text.slice(0, 10)}`}
                className="group flex items-center justify-between gap-2 rounded-2xl bg-white/80 border border-[#EFE2C0] px-3.5 py-2.5 text-sm text-[#3F341D]"
              >
                <span className="leading-snug">&ldquo;{text}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => removeGratitudeItem(today, idx)}
                  aria-label="Remove gratitude note"
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[#AA9871] hover:text-[#B45E4C] hover:bg-[#F9ECE8] sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="rounded-2xl bg-white/65 border border-[#EFE2C0] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#7A6740]">
        <Sparkles className="w-3.5 h-3.5 text-[#C99B3B] shrink-0" />
        <span>Little moments add up to a warm life.</span>
      </div>
    </section>
  );
}
