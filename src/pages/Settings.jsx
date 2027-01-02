import { useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Briefcase,
  Check,
  Download,
  Home,
  Lock,
  MessageSquareHeart,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserRoundPlus,
} from 'lucide-react';
import {
  getTodayKey,
  normalizeThemeKey,
  RECOVERY_QUESTIONS,
  resolveSeason,
  ROOM_THEMES,
  SEASONS,
  useBloom,
} from '../context/BloomContext';
import { usePwaInstall } from '../hooks/usePwaInstall';

const ACCENT_PRESETS = [
  '#5F7F66',
  '#C4826D',
  '#8E77B2',
  '#5584AB',
  '#C99B3B',
  '#B86B82',
];

export default function Settings({ onOpenFeedback, onOpenInstall }) {
  const { isStandalone, canPrompt, triggerInstall } = usePwaInstall();
  const {
    data,
    updateProfile,
    switchUserSession,
    setProfilePin,
    removeProfilePin,
    hasProfilePin,
    saveRecoveryQuestions,
    importAllData,
    resetToSample,
    clearAllData,
  } = useBloom();

  const [name, setName] = useState(data.profile.name || '');
  const [dailyIntention, setDailyIntention] = useState(data.profile.dailyIntention || '');
  const [waterGoal, setWaterGoal] = useState(data.profile.dailyWaterGoal || 8);
  const [currency, setCurrency] = useState(data.profile.currency || 'INR');
  const [savedNotice, setSavedNotice] = useState('');
  const [dataNotice, setDataNotice] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [currentPin, setCurrentPin] = useState('');
  const [pinNotice, setPinNotice] = useState('');
  const [recA1, setRecA1] = useState('');
  const [recA2, setRecA2] = useState('');
  const [recNotice, setRecNotice] = useState('');
  const profileLocked = hasProfilePin(data.profile?.name);
  const recoveryPool =
    data.profile?.accountType === 'work'
      ? RECOVERY_QUESTIONS.work
      : RECOVERY_QUESTIONS.personal;

  const fileInputRef = useRef(null);

  const activeRoomTheme = normalizeThemeKey(data.profile.roomTheme);
  const activeAccent = data.profile.accentColor || ROOM_THEMES[activeRoomTheme].accent;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || data.profile.name || 'Friend',
      dailyIntention: dailyIntention.trim(),
      dailyWaterGoal: Math.max(1, Math.min(12, Number(waterGoal) || 8)),
      currency,
    });
    setSavedNotice('Settings saved');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleExport = async () => {
    const json = JSON.stringify(data, null, 2);
    const filename = `bloom-backup-${getTodayKey()}.json`;

    if (Capacitor.isNativePlatform()) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          const file = new File([json], filename, { type: 'application/json' });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({ files: [file], title: 'Bloom Backup' });
            setDataNotice('Backup shared cleanly');
            return;
          }
          await navigator.share({ title: filename, text: json });
          setDataNotice('Backup shared as text');
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(json);
          setDataNotice('Backup JSON copied to clipboard');
          return;
        }
      } catch {
        // Fall through to standard anchor attempt
      }
    }

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDataNotice('Backup downloaded as JSON');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const ok = importAllData(parsed);
        if (ok) {
          setName(parsed.profile?.name || '');
          setDailyIntention(parsed.profile?.dailyIntention || '');
          setWaterGoal(parsed.profile?.dailyWaterGoal || 8);
          setCurrency(parsed.profile?.currency || 'INR');
          setDataNotice('Backup restored successfully');
        } else {
          setDataNotice('Invalid backup file.');
        }
      } catch {
        setDataNotice('Could not read JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.14em] opacity-70 font-medium">
          Preferences &amp; Privacy
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium mt-1">
          Settings
        </h1>
      </header>

      {/* Room Themes & Custom Accent Card */}
      <section className="rounded-2xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom text-[#F3F4F6] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-medium">Room Themes</h2>
            <p className="text-xs sm:text-sm text-[#9CA3AF] mt-0.5">
              Applies across the entire app via <code className="text-xs">data-theme</code>
            </p>
          </div>
          <span className="w-10 h-10 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#9CA3AF]">
            <Palette className="w-5 h-5" style={{ color: activeAccent }} />
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(ROOM_THEMES).map(([key, theme]) => {
            const selected = activeRoomTheme === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => updateProfile({ roomTheme: key, accentColor: theme.accent })}
                className={`rounded-2xl p-4 border text-left transition-all cursor-pointer flex items-center justify-between gap-3 sm:block ${
                  selected ? 'ring-2 shadow-bloom-sm' : 'hover:opacity-95'
                }`}
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderColor: selected ? theme.accent : theme.border,
                  boxShadow: selected ? `0 0 0 2px ${theme.accent}44` : undefined,
                }}
              >
                <div className="flex items-center justify-between sm:mb-3">
                  {/* Circular split-color preview swatch */}
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full border shadow-xs shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${theme.bg} 50%, ${theme.accent} 50%)`,
                      borderColor: theme.border,
                    }}
                  />
                  {selected && (
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 hidden sm:flex"
                      style={{ backgroundColor: `${theme.accent}22`, color: theme.accent }}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-serif text-sm font-semibold leading-tight truncate">
                    {theme.label}
                  </p>
                  <p className="text-[11px] opacity-75 mt-0.5 truncate">{theme.subtitle}</p>
                </div>

                {selected && (
                  <Check className="w-4 h-4 shrink-0 sm:hidden" style={{ color: theme.accent }} />
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-[#2A2D35] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Accent Color
            </p>
            <p className="text-xs text-[#6B7280]">Used for highlights and focus rings</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_PRESETS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => updateProfile({ accentColor: hex })}
                aria-label={`Select accent color ${hex}`}
                className={`w-8 h-8 rounded-full cursor-pointer transition-transform ${
                  activeAccent.toLowerCase() === hex.toLowerCase()
                    ? 'ring-2 ring-offset-2 ring-offset-[#1B1D22] ring-white scale-110'
                    : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
            <label
              title="Custom color picker"
              className="ml-1 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141518] border border-[#2A2D35] text-xs font-medium text-[#D1D5DB] cursor-pointer"
            >
              <span>Custom</span>
              <input
                type="color"
                value={activeAccent}
                onChange={(e) => updateProfile({ accentColor: e.target.value })}
                aria-label="Custom accent color picker"
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </div>
        </div>

        {/* Meadow & Forest Seasonal Edition Picker */}
        <div className="pt-4 border-t border-[#2A2D35] space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Botanical Season ({SEASONS[resolveSeason(data.profile?.seasonMode)]?.label})
            </p>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Changes your Meadow weather &amp; Forest canopy palette
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {Object.values(SEASONS).map((season) => {
              const currentMode = data.profile?.seasonMode || 'auto';
              const selected = currentMode === season.id;
              return (
                <button
                  key={season.id}
                  type="button"
                  onClick={() => updateProfile({ seasonMode: season.id })}
                  style={{
                    backgroundColor: selected ? 'var(--bloom-surface)' : 'var(--bloom-surface-alt)',
                    borderColor: selected ? 'var(--bloom-accent)' : 'var(--bloom-border)',
                    color: 'var(--bloom-text)',
                  }}
                  className={`rounded-xl px-3 py-2.5 border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    selected ? 'ring-1 ring-[var(--bloom-accent)]/40' : 'hover:opacity-90'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: season.swatch }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{season.label}</p>
                    <p style={{ color: 'var(--bloom-muted)' }} className="text-[10px] truncate">
                      {season.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start text-[#2F2A25]">
        {/* Personalization Card */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#2F2A25]">Profile &amp; Goals</h2>
              <p className="text-xs sm:text-sm text-[#7B7063] mt-0.5">
                Customize your greeting and daily hydration target
              </p>
            </div>
            <span className="w-10 h-10 rounded-2xl bg-[#EEF3EC] flex items-center justify-center text-[#54735B]">
              <SlidersHorizontal className="w-5 h-5" />
            </span>
          </div>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7B7063]">
              Display name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name..."
              className="mt-1.5 w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#C5D8C0]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7B7063]">
              Daily intention
            </span>
            <input
              type="text"
              value={dailyIntention}
              onChange={(e) => setDailyIntention(e.target.value)}
              placeholder="Move gently today."
              className="mt-1.5 w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#C5D8C0]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7B7063]">
                Daily water goal (glasses)
              </span>
              <input
                type="number"
                min={1}
                max={12}
                value={waterGoal}
                onChange={(e) => setWaterGoal(e.target.value)}
                className="mt-1.5 w-full min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#C5D8C0]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7B7063]">
                Currency
              </span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1.5 w-full min-h-[46px] px-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#C5D8C0]"
              >
                <option value="INR">₹ INR (Indian Rupee)</option>
                <option value="USD">$ USD (US Dollar)</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs font-medium text-[#54735B]">{savedNotice}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={switchUserSession}
                className="min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFE9DF] border border-[#E6DFD3] text-[#2F2A25] text-xs sm:text-sm font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <UserRoundPlus className="w-4 h-4" />
                <span>Switch User</span>
              </button>
              <button
                type="submit"
                style={{ backgroundColor: activeAccent }}
                className="min-h-[46px] px-5 rounded-2xl text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
              >
                <Check className="w-4 h-4" />
                <span>Save changes</span>
              </button>
            </div>
          </div>

          {/* Account Mode (Working Professional vs At Home) + Profile PIN Lock */}
          <div className="pt-4 border-t border-[#E6DFD3] space-y-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7B7063] block mb-2">
                Account Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateProfile({ accountType: 'work' })}
                  className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    data.profile?.accountType === 'work'
                      ? 'bg-[#3B6FD4] border-[#3B6FD4] text-white'
                      : 'bg-[#FAF8F5] border-[#E6DFD3] text-[#2F2A25]'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Working Pro</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateProfile({ accountType: 'personal' })}
                  className={`min-h-[42px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    data.profile?.accountType !== 'work'
                      ? 'bg-[#5B8A68] border-[#5B8A68] text-white'
                      : 'bg-[#FAF8F5] border-[#E6DFD3] text-[#2F2A25]'
                  }`}
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>At Home</span>
                </button>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B7063]">
                <Lock className="w-3.5 h-3.5" />
                <span>Profile PIN Lock ({profileLocked ? 'Protected' : 'Unlocked'})</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder={profileLocked ? 'New PIN (4+ chars)...' : 'Set private PIN...'}
                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#FAF8F5] border border-[#E6DFD3] text-xs text-[#2F2A25]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await setProfilePin(newPin);
                    setPinNotice(res.ok ? 'PIN saved for this profile ✓' : res.error);
                    if (res.ok) setNewPin('');
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#2F2A25] text-white text-xs font-semibold cursor-pointer"
                >
                  {profileLocked ? 'Update PIN' : 'Lock Profile'}
                </button>
              </div>
              {profileLocked && (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value)}
                    placeholder="Current PIN to remove lock..."
                    className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#FAF8F5] border border-[#E6DFD3] text-xs text-[#2F2A25]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await removeProfilePin(currentPin);
                      setPinNotice(res.ok ? 'PIN lock removed' : res.error);
                      if (res.ok) setCurrentPin('');
                    }}
                    className="min-h-[38px] px-3.5 rounded-xl border border-[#E6DFD3] bg-[#FAF8F5] text-xs font-medium text-[#2F2A25] cursor-pointer"
                  >
                    Remove Lock
                  </button>
                </div>
              )}
              {pinNotice && <p className="text-xs text-[#54735B] font-medium">{pinNotice}</p>}

              {/* Recovery Questions (tailored to Working Pro or At Home) */}
              <div className="pt-3 border-t border-[#E6DFD3]/70 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7B7063]">
                  Forgot-PIN Recovery Questions ({data.profile?.accountType === 'work' ? 'Work' : 'Personal'})
                </p>
                <label className="block space-y-1">
                  <span className="text-[11px] text-[#7B7063]">{recoveryPool[0]}</span>
                  <input
                    type="text"
                    value={recA1}
                    onChange={(e) => setRecA1(e.target.value)}
                    placeholder="Your answer..."
                    className="w-full min-h-[38px] px-3 rounded-xl bg-[#FAF8F5] border border-[#E6DFD3] text-xs text-[#2F2A25]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-[#7B7063]">{recoveryPool[1]}</span>
                  <input
                    type="text"
                    value={recA2}
                    onChange={(e) => setRecA2(e.target.value)}
                    placeholder="Your answer..."
                    className="w-full min-h-[38px] px-3 rounded-xl bg-[#FAF8F5] border border-[#E6DFD3] text-xs text-[#2F2A25]"
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#54735B] font-medium">{recNotice}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await saveRecoveryQuestions([
                        { question: recoveryPool[0], answer: recA1 },
                        { question: recoveryPool[1], answer: recA2 },
                      ]);
                      setRecNotice(res.ok ? 'Recovery questions saved ✓' : res.error);
                      if (res.ok) {
                        setRecA1('');
                        setRecA2('');
                      }
                    }}
                    className="min-h-[36px] px-3.5 rounded-xl bg-[#2F2A25] text-white text-xs font-semibold cursor-pointer"
                  >
                    Save Recovery Questions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Backup & Reset Card */}
        <section className="rounded-3xl bg-[#FDF6E3] border border-[#F2E4C2] p-5 sm:p-6 shadow-bloom space-y-4">
          {!isStandalone && (
            <button
              type="button"
              onClick={async () => {
                if (canPrompt) {
                  const res = await triggerInstall();
                  if (res === 'unavailable' && onOpenInstall) onOpenInstall();
                } else if (onOpenInstall) {
                  onOpenInstall();
                }
              }}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{canPrompt ? 'Install Bloom App' : 'How to Install Bloom App'}</span>
            </button>
          )}
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#3F341D]">
              Backup &amp; Reset
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6740] mt-0.5">
              Offline-first: all data lives privately in your browser&apos;s{' '}
              <code className="px-1.5 py-0.5 rounded bg-white/70 text-xs">localStorage</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExport}
              style={{
                backgroundColor: 'var(--bloom-surface)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="min-h-[48px] px-4 rounded-2xl border hover:opacity-90 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                backgroundColor: 'var(--bloom-surface)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="min-h-[48px] px-4 rounded-2xl border hover:opacity-90 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Import JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                resetToSample();
                setName('Sample Preview');
                setWaterGoal(8);
                setCurrency('INR');
                setConfirmClear(false);
                setDataNotice('Sample preview loaded');
              }}
              style={{
                backgroundColor: 'var(--bloom-surface)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="min-h-[48px] px-4 rounded-2xl border hover:opacity-90 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Load Sample Preview</span>
            </button>

            {confirmClear ? (
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setName('');
                  setDailyIntention('');
                  setWaterGoal(8);
                  setConfirmClear(false);
                }}
                className="min-h-[48px] px-4 rounded-2xl bg-[#B45340] hover:bg-[#9E4534] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Confirm Reset &amp; Start Fresh</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[48px] px-4 rounded-2xl bg-[#F9ECE8] hover:bg-[#F4DFD8] border border-[#E8C8BE] text-sm font-medium text-[#8C4535] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Reset App &amp; Start Fresh</span>
              </button>
            )}
          </div>

          {dataNotice && (
            <p className="text-xs font-medium text-[#6B5423] bg-white/80 rounded-2xl px-4 py-2.5">
              {dataNotice}
            </p>
          )}

          {onOpenFeedback && (
            <div className="pt-2 border-t border-[#EAD9AE] flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#3F341D]">Have feedback or an idea?</p>
                <p className="text-xs text-[#7A6740]">Share ratings, suggestions, or bug reports.</p>
              </div>
              <button
                type="button"
                onClick={onOpenFeedback}
                className="min-h-[42px] px-4 rounded-2xl bg-[#3F341D] hover:bg-[#2F2614] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <MessageSquareHeart className="w-4 h-4 text-[#E58D9D]" />
                <span>Send Feedback</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
