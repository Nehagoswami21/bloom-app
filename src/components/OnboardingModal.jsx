import { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Home,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useBloom } from '../context/BloomContext';

export default function OnboardingModal() {
  const { enterUserProfile, getProfileLockState, resetToSample } = useBloom();
  const [step, setStep] = useState('type'); // 'type' | 'name'
  const [accountType, setAccountType] = useState('personal'); // 'personal' | 'work'
  const [nameInput, setNameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const lockState = nameInput.trim()
    ? getProfileLockState(nameInput)
    : { exists: false, isCreator: false, hasPin: false };

  const needsPinSetup = lockState.isCreator && !lockState.hasPin;
  const needsPinUnlock = lockState.hasPin;

  const handleChooseType = (type) => {
    setAccountType(type);
    setError('');
    setStep('name');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleaned = nameInput.trim();
    if (!cleaned) return;

    if (needsPinSetup) {
      if (pinInput.trim().length < 4) {
        setError('Please create a private PIN of at least 4 characters.');
        return;
      }
      if (pinInput.trim() !== pinConfirm.trim()) {
        setError('PINs do not match. Please try again.');
        return;
      }
    }

    if (needsPinUnlock && !pinInput.trim()) {
      setError(`Please enter the PIN to unlock ${cleaned}.`);
      return;
    }

    setSubmitting(true);
    try {
      const result = await enterUserProfile(cleaned, {
        accountType,
        pin: pinInput.trim(),
      });
      if (!result?.ok) {
        setError(result?.error || 'Could not open profile.');
      }
    } finally {
      setSubmitting(false);
    }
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
        className="relative z-10 w-full max-w-md rounded-3xl border p-6 sm:p-8 shadow-bloom space-y-6 text-center"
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

        {step === 'type' ? (
          <>
            <div className="space-y-2">
              <h1
                id="onboarding-title"
                className="font-serif text-3xl sm:text-4xl font-medium tracking-tight"
              >
                Welcome to Bloom
              </h1>
              <p style={{ color: 'var(--bloom-muted)' }} className="text-sm sm:text-base">
                How does your day usually look?
              </p>
            </div>

            <div className="space-y-3 text-left">
              <button
                type="button"
                onClick={() => handleChooseType('work')}
                style={{
                  backgroundColor: 'var(--bloom-bg)',
                  borderColor: 'var(--bloom-border)',
                }}
                className="w-full rounded-2xl border p-4 flex items-center gap-4 hover:border-[#3B6FD4] transition-all cursor-pointer group"
              >
                <span className="w-11 h-11 rounded-2xl bg-[#3B6FD4]/15 border border-[#3B6FD4]/30 text-[#3B6FD4] flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-medium leading-tight">
                    Working Professional
                  </h2>
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-xs mt-0.5 leading-snug">
                    Track office days, WFH &amp; leaves left, gym rhythm, and weekend plans
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleChooseType('personal')}
                style={{
                  backgroundColor: 'var(--bloom-bg)',
                  borderColor: 'var(--bloom-border)',
                }}
                className="w-full rounded-2xl border p-4 flex items-center gap-4 hover:border-[#5B8A68] transition-all cursor-pointer group"
              >
                <span className="w-11 h-11 rounded-2xl bg-[#5B8A68]/15 border border-[#5B8A68]/30 text-[#5B8A68] flex items-center justify-center shrink-0">
                  <Home className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-medium leading-tight">
                    At Home / Personal
                  </h2>
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-xs mt-0.5 leading-snug">
                    Cozy habits, journaling, reading, self-care &amp; calm home routines
                  </p>
                </div>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setStep('type');
                    setError('');
                    setPinInput('');
                    setPinConfirm('');
                  }}
                  style={{ color: 'var(--bloom-muted)' }}
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                  style={{
                    backgroundColor:
                      accountType === 'work' ? 'rgba(59,111,212,0.14)' : 'rgba(91,138,104,0.14)',
                    color: accountType === 'work' ? '#3B6FD4' : '#5B8A68',
                  }}
                >
                  {accountType === 'work' ? 'Work + Life' : 'At Home'}
                </span>
              </div>

              <h1
                id="onboarding-title"
                className="font-serif text-2xl sm:text-3xl font-medium tracking-tight pt-1"
              >
                What should I call you?
              </h1>
              <p style={{ color: 'var(--bloom-muted)' }} className="text-[11px]">
                New names start fresh · Returning names restore their own garden
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-left">
              <input
                type="text"
                autoFocus
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setError('');
                }}
                placeholder="Your name..."
                aria-label="Your display name"
                style={{
                  backgroundColor: 'var(--bloom-bg)',
                  borderColor: 'var(--bloom-border)',
                  color: 'var(--bloom-text)',
                }}
                className="w-full min-h-[48px] px-4 rounded-2xl border text-center text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#6F9277]/45"
              />

              {needsPinSetup && (
                <div className="rounded-2xl border border-[#C99B3B]/40 bg-[#C99B3B]/10 p-3.5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#C99B3B] shrink-0" />
                    <span>Creator profile — set your private PIN</span>
                  </div>
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-[11px] leading-snug">
                    Only you or someone you share this PIN with will be able to open Neha on this device.
                  </p>
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Create PIN (4+ chars)..."
                    aria-label="Create creator PIN"
                    style={{
                      backgroundColor: 'var(--bloom-bg)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm focus:outline-none"
                  />
                  <input
                    type="password"
                    value={pinConfirm}
                    onChange={(e) => setPinConfirm(e.target.value)}
                    placeholder="Confirm PIN..."
                    aria-label="Confirm creator PIN"
                    style={{
                      backgroundColor: 'var(--bloom-bg)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm focus:outline-none"
                  />
                </div>
              )}

              {needsPinUnlock && (
                <div className="rounded-2xl border border-[#4B8BF5]/35 bg-[#4B8BF5]/10 p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Lock className="w-3.5 h-3.5 text-[#4B8BF5]" />
                    <span>
                      {lockState.isCreator
                        ? 'Creator profile locked — enter PIN'
                        : `Enter PIN to unlock ${nameInput.trim()}`}
                    </span>
                  </div>
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter private PIN..."
                    aria-label="Profile unlock PIN"
                    style={{
                      backgroundColor: 'var(--bloom-bg)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p className="text-xs font-medium text-red-400 text-center px-2">{error}</p>
              )}

              <button
                type="submit"
                disabled={!nameInput.trim() || submitting}
                style={{ backgroundColor: 'var(--bloom-accent)' }}
                className="w-full min-h-[50px] rounded-2xl text-white text-sm font-semibold shadow-bloom-sm hover:opacity-95 disabled:opacity-45 transition-all cursor-pointer"
              >
                {submitting
                  ? 'Opening...'
                  : needsPinUnlock
                  ? 'Unlock profile'
                  : needsPinSetup
                  ? 'Lock & enter Neha'
                  : 'Start blooming'}
              </button>
            </form>

            {!lockState.isCreator && !needsPinUnlock && (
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
            )}
          </>
        )}
      </div>
    </div>
  );
}
