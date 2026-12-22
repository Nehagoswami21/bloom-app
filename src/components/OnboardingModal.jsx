import { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Home,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RECOVERY_QUESTIONS, useBloom } from '../context/BloomContext';

export default function OnboardingModal() {
  const {
    enterUserProfile,
    getProfileLockState,
    getRecoveryQuestions,
    recoverProfileWithAnswers,
    resetToSample,
  } = useBloom();
  const [step, setStep] = useState('type'); // 'type' | 'name' | 'recover'
  const [accountType, setAccountType] = useState('personal'); // 'personal' | 'work'
  const [nameInput, setNameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Recovery question setup (for Creator first-time PIN setup)
  const [setupA1, setSetupA1] = useState('');
  const [setupA2, setSetupA2] = useState('');

  // Forgot PIN recovery answers
  const [recoveryAnswers, setRecoveryAnswers] = useState(['', '']);
  const [recoveryNewPin, setRecoveryNewPin] = useState('');

  const lockState = nameInput.trim()
    ? getProfileLockState(nameInput)
    : { exists: false, isCreator: false, hasPin: false, hasRecovery: false };

  const needsPinSetup = lockState.isCreator && !lockState.hasPin;
  const needsPinUnlock = lockState.hasPin;
  const questionPool = RECOVERY_QUESTIONS[accountType] || RECOVERY_QUESTIONS.personal;
  const savedQuestions = nameInput.trim() ? getRecoveryQuestions(nameInput) : [];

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
      if (setupA1.trim().length < 2 || setupA2.trim().length < 2) {
        setError('Please answer both recovery questions so you never get locked out.');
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
        recoveryItems: needsPinSetup
          ? [
              { question: questionPool[0], answer: setupA1 },
              { question: questionPool[1], answer: setupA2 },
            ]
          : undefined,
      });
      if (!result?.ok) {
        setError(result?.error || 'Could not open profile.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await recoverProfileWithAnswers(nameInput, recoveryAnswers, recoveryNewPin);
      if (!res?.ok) {
        setError(res?.error || 'Could not verify answers.');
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
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 pt-8 sm:pt-6 overflow-y-auto"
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
        className="relative z-10 w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-3xl border p-6 sm:p-8 shadow-bloom space-y-5 text-center"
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
        ) : step === 'recover' ? (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setStep('name');
                    setError('');
                  }}
                  style={{ color: 'var(--bloom-muted)' }}
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to PIN</span>
                </button>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C99B3B]">
                  <KeyRound className="w-3.5 h-3.5" />
                  Recovery
                </span>
              </div>
              <h1 id="onboarding-title" className="font-serif text-2xl font-medium">
                Recover {nameInput.trim()}
              </h1>
              <p style={{ color: 'var(--bloom-muted)' }} className="text-xs">
                Answer your saved questions to reset your PIN cleanly
              </p>
            </div>

            {savedQuestions.length === 0 ? (
              <p className="text-xs rounded-2xl border border-[#C99B3B]/35 bg-[#C99B3B]/10 p-4 leading-relaxed">
                No recovery questions were saved for this profile yet. Once unlocked, add them in Settings → Profile PIN Lock.
              </p>
            ) : (
              <form onSubmit={handleRecoverSubmit} className="space-y-3 text-left">
                {savedQuestions.map((q, idx) => (
                  <label key={idx} className="block space-y-1">
                    <span className="text-xs font-medium">{q}</span>
                    <input
                      type="text"
                      value={recoveryAnswers[idx] || ''}
                      onChange={(e) => {
                        const next = [...recoveryAnswers];
                        next[idx] = e.target.value;
                        setRecoveryAnswers(next);
                        setError('');
                      }}
                      placeholder="Your answer..."
                      style={{
                        backgroundColor: 'var(--bloom-bg)',
                        borderColor: 'var(--bloom-border)',
                        color: 'var(--bloom-text)',
                      }}
                      className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm focus:outline-none"
                    />
                  </label>
                ))}

                <label className="block space-y-1 pt-1">
                  <span className="text-xs font-semibold">Choose a new PIN (4+ chars)</span>
                  <input
                    type="password"
                    value={recoveryNewPin}
                    onChange={(e) => setRecoveryNewPin(e.target.value)}
                    placeholder="New private PIN..."
                    style={{
                      backgroundColor: 'var(--bloom-bg)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm focus:outline-none"
                  />
                </label>

                {error && <p className="text-xs font-medium text-red-400 text-center">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: 'var(--bloom-accent)' }}
                  className="w-full min-h-[46px] rounded-2xl text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Verifying...' : 'Reset PIN & Unlock'}
                </button>
              </form>
            )}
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
                    className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm focus:outline-none"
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
                    className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm focus:outline-none"
                  />

                  <div className="pt-1 border-t border-[#C99B3B]/25 space-y-2">
                    <p className="text-[11px] font-semibold">Recovery questions (in case you forget)</p>
                    <label className="block space-y-1">
                      <span className="text-[11px] opacity-85">{questionPool[0]}</span>
                      <input
                        type="text"
                        value={setupA1}
                        onChange={(e) => setSetupA1(e.target.value)}
                        placeholder="Your answer..."
                        style={{
                          backgroundColor: 'var(--bloom-bg)',
                          borderColor: 'var(--bloom-border)',
                          color: 'var(--bloom-text)',
                        }}
                        className="w-full min-h-[38px] px-3 rounded-xl border text-xs focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] opacity-85">{questionPool[1]}</span>
                      <input
                        type="text"
                        value={setupA2}
                        onChange={(e) => setSetupA2(e.target.value)}
                        placeholder="Your answer..."
                        style={{
                          backgroundColor: 'var(--bloom-bg)',
                          borderColor: 'var(--bloom-border)',
                          color: 'var(--bloom-text)',
                        }}
                        className="w-full min-h-[38px] px-3 rounded-xl border text-xs focus:outline-none"
                      />
                    </label>
                  </div>
                </div>
              )}

              {needsPinUnlock && (
                <div className="rounded-2xl border border-[#4B8BF5]/35 bg-[#4B8BF5]/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Lock className="w-3.5 h-3.5 text-[#4B8BF5]" />
                      <span>
                        {lockState.isCreator
                          ? 'Creator profile locked'
                          : `Unlock ${nameInput.trim()}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep('recover');
                      }}
                      className="text-[11px] font-semibold text-[#4B8BF5] hover:underline cursor-pointer"
                    >
                      Forgot PIN?
                    </button>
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
