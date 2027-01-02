import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  Home,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  HERO_SCENES,
  RECOVERY_QUESTIONS,
  ROOM_THEMES,
  useBloom,
} from '../context/BloomContext';
import SpatialSceneCanvas from './widgets/SpatialSceneCanvas';
import { SceneThumbnail } from './widgets/HeroScenes';

const THEME_SWATCH_KEYS = [
  'midnight',
  'mocha-cream',
  'plum-night',
  'sage-morning',
  'blush',
  'studio-desk',
];

export default function OnboardingModal() {
  const {
    data,
    updateProfile,
    enterUserProfile,
    getProfileLockState,
    getRecoveryQuestions,
    recoverProfileWithAnswers,
    resetToSample,
  } = useBloom();

  const [step, setStep] = useState('studio'); // 'studio' | 'name' | 'recover'
  const [accountType, setAccountType] = useState('personal');
  const [previewScene, setPreviewScene] = useState(
    HERO_SCENES[data.profile?.heroScene] ? data.profile.heroScene : 'winter-village'
  );
  const [previewTheme, setPreviewTheme] = useState(data.profile?.roomTheme || 'midnight');
  const [sceneTouched, setSceneTouched] = useState(false);
  const [themeTouched, setThemeTouched] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [setupA1, setSetupA1] = useState('');
  const [setupA2, setSetupA2] = useState('');
  const [recoveryAnswers, setRecoveryAnswers] = useState(['', '']);
  const [recoveryNewPin, setRecoveryNewPin] = useState('');

  const tiltRef = useRef({ x: 0, y: 0 });

  const lockState = nameInput.trim()
    ? getProfileLockState(nameInput)
    : { exists: false, isCreator: false, hasPin: false, hasRecovery: false };

  const needsPinSetup = lockState.isCreator && !lockState.hasPin;
  const needsPinUnlock = lockState.hasPin;
  const questionPool = RECOVERY_QUESTIONS[accountType] || RECOVERY_QUESTIONS.personal;
  const savedQuestions = nameInput.trim() ? getRecoveryQuestions(nameInput) : [];

  const handleSelectScene = (sceneId) => {
    setPreviewScene(sceneId);
    setSceneTouched(true);
    updateProfile({ heroScene: sceneId });
  };

  const handleSelectTheme = (themeKey) => {
    setPreviewTheme(themeKey);
    setThemeTouched(true);
    updateProfile({
      roomTheme: themeKey,
      accentColor: (ROOM_THEMES[themeKey] || ROOM_THEMES.midnight).accent,
    });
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
      } else {
        // Preserve returning users' saved heroScene & roomTheme unless explicitly changed in Step 1
        const patch = {};
        if (sceneTouched) patch.heroScene = previewScene;
        if (themeTouched) {
          patch.roomTheme = previewTheme;
          patch.accentColor = (ROOM_THEMES[previewTheme] || ROOM_THEMES.midnight).accent;
        }
        if (Object.keys(patch).length > 0) {
          updateProfile(patch);
        }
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
      if (!res?.ok) setError(res?.error || 'Could not verify answers.');
    } finally {
      setSubmitting(false);
    }
  };

  const formattedDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const activeThemeObj = ROOM_THEMES[previewTheme] || ROOM_THEMES.midnight;
  const previewGreeting = nameInput.trim()
    ? `Good evening, ${nameInput.trim()}`
    : 'Good evening, friend';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      style={{ backgroundColor: 'var(--bloom-bg)', color: 'var(--bloom-text)' }}
      className="fixed inset-0 z-50 overflow-y-auto flex items-start md:items-center justify-center p-3 sm:p-6"
    >
      <div
        className="bloom-glass-card w-full max-w-5xl rounded-[32px] overflow-hidden grid grid-cols-1 md:grid-cols-12 my-auto shadow-2xl"
      >
        {/* LEFT PANE: Studio Customizer / Account / PIN Recovery */}
        <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Top label */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-serif text-base font-medium opacity-85">Bloom</span>
              <span style={{ color: 'var(--bloom-muted)' }} className="font-medium">
                {step === 'studio' ? 'Step 1 of 2' : step === 'name' ? 'Step 2 of 2' : 'Recovery'}
              </span>
            </div>

            {step === 'studio' && (
              <div className="space-y-4">
                <div>
                  <h1 id="onboarding-title" className="font-serif text-3xl sm:text-4xl font-medium tracking-tight">
                    Pick your view.
                  </h1>
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-xs sm:text-sm mt-1.5 leading-relaxed">
                    It sits at the top of Today and shifts gently from dawn to night as your habits glow.
                  </p>
                </div>

                {/* 5 Rich 3D Scene Thumbnail Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {Object.values(HERO_SCENES).map((scene) => {
                    const selected = previewScene === scene.id;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleSelectScene(scene.id)}
                        style={{
                          borderColor: selected ? '#6F5CE6' : 'var(--bloom-border)',
                        }}
                        className={`rounded-2xl border-2 p-1 text-left transition-all cursor-pointer active:scale-95 ${
                          selected ? 'ring-2 ring-[#6F5CE6]/35 shadow-lg' : 'hover:opacity-95'
                        }`}
                      >
                        <div className="relative aspect-[120/74] rounded-xl overflow-hidden">
                          <SceneThumbnail sceneId={scene.id} />
                          {selected && (
                            <span
                              style={{ backgroundColor: '#FFFFFF', color: '#4A3DB8' }}
                              className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center shadow"
                            >
                              <Check className="w-2.5 h-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="block text-[10.5px] font-semibold mt-1 px-0.5 truncate">
                          {scene.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* "Colour" Swatch Grid — Tactile Mini Aa Typography Cards */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Colour</span>
                    <span style={{ color: 'var(--bloom-muted)' }} className="text-xs font-medium">
                      {activeThemeObj.label} · {activeThemeObj.subtitle}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {THEME_SWATCH_KEYS.map((key) => {
                      const theme = ROOM_THEMES[key];
                      const selected = previewTheme === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleSelectTheme(key)}
                          title={theme.label}
                          aria-label={`${theme.label} colour theme`}
                          style={{
                            backgroundColor: theme.bg,
                            color: theme.text,
                            borderColor: selected ? '#6F5CE6' : theme.border,
                          }}
                          className={`h-14 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer active:scale-95 ${
                            selected ? 'ring-2 ring-[#6F5CE6]/40 scale-[1.04]' : 'hover:opacity-95'
                          }`}
                        >
                          <span className="font-serif text-base font-medium leading-none">Aa</span>
                          <span className="text-[9px] font-medium opacity-70 leading-none">
                            {theme.label.split(' ')[0]}
                          </span>
                          <span
                            className="w-5 h-1 rounded-full mt-0.5"
                            style={{ backgroundColor: theme.accent }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personal vs Working Professional */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'personal', label: 'At Home / Personal', icon: Home },
                    { id: 'work', label: 'Working Professional', icon: Briefcase },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = accountType === opt.id;
                    const isDarkTheme = activeThemeObj.isDark;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAccountType(opt.id)}
                        style={{
                          borderColor: active
                            ? '#6F5CE6'
                            : isDarkTheme
                            ? 'rgba(255,255,255,0.16)'
                            : 'rgba(15,23,42,0.16)',
                          backgroundColor: active
                            ? 'rgba(111, 92, 230, 0.18)'
                            : isDarkTheme
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(15,23,42,0.05)',
                          color: isDarkTheme ? '#F1F5F9' : '#1E293B',
                        }}
                        className="min-h-[44px] px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all hover:opacity-95"
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 'name' && (
              <form id="onboarding-name-form" onSubmit={handleSubmit} className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep('studio');
                    setError('');
                  }}
                  style={{ color: 'var(--bloom-muted)' }}
                  className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer hover:opacity-100"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to view &amp; colour
                </button>

                <div>
                  <h1 id="onboarding-title" className="font-serif text-3xl font-medium">
                    What should I call you?
                  </h1>
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-xs mt-1">
                    Stored privately on this device. Each name keeps its own calm space.
                  </p>
                </div>

                <input
                  type="text"
                  autoFocus
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your first name..."
                  style={{
                    backgroundColor: 'var(--bloom-surface-alt)',
                    borderColor: 'var(--bloom-border)',
                    color: 'var(--bloom-text)',
                  }}
                  className="w-full min-h-[50px] px-4 rounded-2xl border text-sm font-medium focus:outline-none focus:border-[#6F5CE6]"
                />

                {needsPinSetup && (
                  <div className="rounded-2xl border border-[#C99B3B]/45 bg-[#C99B3B]/10 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <ShieldCheck className="w-4 h-4 text-[#C99B3B]" />
                      <span>Creator profile — set your private PIN &amp; recovery</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="password"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder="Create PIN (4+ chars)"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-xs"
                      />
                      <input
                        type="password"
                        value={pinConfirm}
                        onChange={(e) => setPinConfirm(e.target.value)}
                        placeholder="Confirm PIN"
                        className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={setupA1}
                      onChange={(e) => setSetupA1(e.target.value)}
                      placeholder={questionPool[0]}
                      className="w-full min-h-[38px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-xs"
                    />
                    <input
                      type="text"
                      value={setupA2}
                      onChange={(e) => setSetupA2(e.target.value)}
                      placeholder={questionPool[1]}
                      className="w-full min-h-[38px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-xs"
                    />
                  </div>
                )}

                {needsPinUnlock && (
                  <div className="rounded-2xl border border-[#4B8BF5]/40 bg-[#4B8BF5]/10 p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#4B8BF5]" />
                        {lockState.isCreator ? 'Creator profile locked' : `Unlock ${nameInput.trim()}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setStep('recover');
                        }}
                        className="text-[11px] font-semibold text-[#6C9BF5] hover:underline cursor-pointer"
                      >
                        Forgot PIN?
                      </button>
                    </div>
                    <input
                      type="password"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Enter PIN..."
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-sm"
                    />
                  </div>
                )}

                {error && <p className="text-xs font-medium text-red-400">{error}</p>}
              </form>
            )}

            {step === 'recover' && (
              <form id="onboarding-recover-form" onSubmit={handleRecoverSubmit} className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep('name');
                    setError('');
                  }}
                  style={{ color: 'var(--bloom-muted)' }}
                  className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to unlock
                </button>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-[#6C9BF5]" />
                  <h2 className="font-serif text-2xl font-medium">Recover {nameInput.trim()}</h2>
                </div>
                {savedQuestions.length === 0 ? (
                  <p style={{ color: 'var(--bloom-muted)' }} className="text-xs">
                    No recovery questions were saved for this profile yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {savedQuestions.map((q, i) => (
                      <label key={i} className="block space-y-1">
                        <span className="text-xs font-medium opacity-85">{q}</span>
                        <input
                          type="text"
                          value={recoveryAnswers[i] || ''}
                          onChange={(e) => {
                            const next = [...recoveryAnswers];
                            next[i] = e.target.value;
                            setRecoveryAnswers(next);
                          }}
                          placeholder="Your answer..."
                          className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-xs"
                        />
                      </label>
                    ))}
                    <input
                      type="password"
                      value={recoveryNewPin}
                      onChange={(e) => setRecoveryNewPin(e.target.value)}
                      placeholder="New PIN (4+ chars)"
                      className="w-full min-h-[42px] px-3 rounded-xl border border-[var(--bloom-border)] bg-[var(--bloom-bg)] text-xs"
                    />
                  </div>
                )}
                {error && <p className="text-xs font-medium text-red-400">{error}</p>}
              </form>
            )}
          </div>

          {/* Bottom Action Row */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--bloom-border)]/70">
            <button
              type="button"
              onClick={resetToSample}
              style={{ color: 'var(--bloom-muted)' }}
              className="text-xs font-medium hover:opacity-100 cursor-pointer inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Try sample preview
            </button>

            {step === 'studio' ? (
              <button
                type="button"
                onClick={() => setStep('name')}
                className="bloom-cta-glow min-h-[46px] px-7 rounded-full text-white text-sm font-semibold cursor-pointer active:scale-97 transition-transform"
              >
                Continue
              </button>
            ) : step === 'name' ? (
              <button
                type="submit"
                form="onboarding-name-form"
                disabled={submitting || !nameInput.trim()}
                className="bloom-cta-glow min-h-[46px] px-7 rounded-full text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Opening...' : 'Start blooming'}
              </button>
            ) : (
              <button
                type="submit"
                form="onboarding-recover-form"
                disabled={submitting || savedQuestions.length === 0}
                className="bloom-cta-glow min-h-[46px] px-6 rounded-full text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                Reset PIN
              </button>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Live Side-by-Side 3D Atmospheric Preview */}
        <div
          className="md:col-span-5 relative min-h-[200px] md:min-h-[460px] overflow-hidden flex flex-col justify-between p-6"
          style={{ backgroundColor: activeThemeObj.bg }}
        >
          <SpatialSceneCanvas
            scene={previewScene}
            skyKey="night"
            tiltRef={tiltRef}
            completedCount={3}
          />
          <div className="relative z-10 text-white pointer-events-none">
            <p className="font-serif text-3xl sm:text-[34px] font-medium leading-[1.08] tracking-tight drop-shadow">
              {previewGreeting}
            </p>
            <p className="text-xs text-white/80 mt-2">{formattedDate}</p>
          </div>

          <div className="relative z-10 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 p-3 text-white flex items-center justify-between text-xs">
            <span>{HERO_SCENES[previewScene]?.label}</span>
            <span className="opacity-80">{activeThemeObj.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
