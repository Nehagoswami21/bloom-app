import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useBloom } from '../context/BloomContext';

export default function OnboardingModal() {
  const { enterUserProfile, resetToSample } = useBloom();
  const [nameInput, setNameInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    enterUserProfile(cleaned);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      style={{ backgroundColor: 'var(--bloom-bg)', color: 'var(--bloom-text)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      {/* Subtle botanical ambient backdrop */}
      <svg
        viewBox="0 0 800 600"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-20"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="140" cy="120" r="140" fill="#6F9277" opacity="0.2" />
        <circle cx="670" cy="480" r="170" fill="#E58D9D" opacity="0.16" />
        <path
          d="M 60 560 Q 110 420 175 340 M 115 445 Q 70 420 48 380 M 140 400 Q 185 385 215 350"
          stroke="#6F9277"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity="0.35"
        />
        <path
          d="M 740 580 Q 690 450 635 370 M 695 470 Q 740 445 764 410"
          stroke="#7DA386"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity="0.35"
        />
      </svg>

      <div
        style={{
          backgroundColor: 'var(--bloom-surface)',
          borderColor: 'var(--bloom-border)',
          color: 'var(--bloom-text)',
        }}
        className="relative z-10 w-full max-w-md rounded-3xl border p-7 sm:p-9 shadow-bloom space-y-6 text-center"
      >
        {/* Minimal botanical sprout emblem */}
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#6F9277]/15 border border-[#6F9277]/30 flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
            <path d="M18 30 Q19 21 18 12" stroke="#5E9469" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M18 22 C11 19 8 14 7 9 C12 10 15 15 18 22 Z" fill="#6BA476" />
            <path d="M18 18 C25 15 28 10 29 5 C24 6 21 11 18 18 Z" fill="#82BA8C" />
            <circle cx="18" cy="10" r="3" fill="#F2A3B2" />
          </svg>
        </div>

        <div className="space-y-2">
          <h1 id="onboarding-title" className="font-serif text-3xl sm:text-4xl font-medium tracking-tight">
            Welcome to Bloom
          </h1>
          <p style={{ color: 'var(--bloom-muted)' }} className="text-sm sm:text-base">
            What should I call you?
          </p>
          <p style={{ color: 'var(--bloom-muted)' }} className="text-[11px] opacity-80">
            New names start with a fresh garden · Returning names restore yours
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
          <input
            type="text"
            autoFocus
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your name..."
            aria-label="Your display name"
            style={{
              backgroundColor: 'var(--bloom-bg)',
              borderColor: 'var(--bloom-border)',
              color: 'var(--bloom-text)',
            }}
            className="w-full min-h-[50px] px-4 rounded-2xl border text-center text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#6F9277]/45"
          />

          <button
            type="submit"
            disabled={!nameInput.trim()}
            style={{ backgroundColor: 'var(--bloom-accent)' }}
            className="w-full min-h-[50px] rounded-2xl text-white text-sm font-semibold shadow-bloom-sm hover:opacity-95 disabled:opacity-45 transition-all cursor-pointer"
          >
            Start blooming
          </button>
        </form>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => resetToSample()}
            style={{ color: 'var(--bloom-muted)' }}
            className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline opacity-75 hover:opacity-100 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load sample preview</span>
          </button>
        </div>
      </div>
    </div>
  );
}
