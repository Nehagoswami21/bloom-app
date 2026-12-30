import { useEffect } from 'react';
import {
  BookMarked,
  BookOpen,
  Brain,
  Briefcase,
  CalendarDays,
  Download,
  HeartPulse,
  MessageSquareHeart,
  Settings as SettingsIcon,
  Sparkles,
  StickyNote,
  Sun,
  SunDim,
  Target,
  Trophy,
  UserRoundPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import { usePwaInstall } from '../hooks/usePwaInstall';

const EVERYTHING_TILES = [
  { id: 'today', label: 'Today', icon: Sun, bg: '#FEF3D6', color: '#B87616' },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays, bg: '#E3EFFD', color: '#2F6BC4' },
  { id: 'goals', label: 'Goals', icon: Target, bg: '#E6F5EA', color: '#2E7D4A' },
  { id: 'journal', label: 'Journal', icon: BookOpen, bg: '#FCEAE8', color: '#BD524D' },
  { id: 'library', label: 'Library', icon: BookMarked, bg: '#F7ECE1', color: '#9D6238' },
  { id: 'money', label: 'Money', icon: Wallet, bg: '#E3F4EE', color: '#267A62' },
  { id: 'vision', label: 'Vision board', icon: Sparkles, bg: '#FBF0DC', color: '#B47922' },
  { id: 'notes', label: 'Notes', icon: StickyNote, bg: '#E8EEFC', color: '#4564B8' },
  { id: 'sunday-reset', label: 'Sunday reset', icon: SunDim, bg: '#EFEAFB', color: '#6E4CB8' },
  { id: 'herbarium', label: 'Trophies', icon: Trophy, bg: '#FDECF1', color: '#BF4E73' },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, bg: '#ECEFF3', color: '#4A5568' },
];

const LIFE_AREA_TILES = [
  { id: 'health-fitness', tab: 'areas', label: 'Health & Fitness', icon: HeartPulse, bg: '#FCEAEF', color: '#C2466B' },
  { id: 'mind', tab: 'areas', label: 'Mind', icon: Brain, bg: '#EAE8FC', color: '#5A4CB8' },
  { id: 'work-study', tab: 'areas', label: 'Work & Study', icon: Briefcase, bg: '#E4EFFB', color: '#2A62AE' },
  { id: 'money-area', tab: 'money', label: 'Money', icon: Wallet, bg: '#E3F4EE', color: '#267A62' },
];

export default function EverythingSheet({ open, onClose, onOpenFeedback, onOpenInstall }) {
  const { activeTab, setActiveTab, switchUserSession } = useBloom();
  const { isStandalone } = usePwaInstall();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const onAndroidBack = (e) => {
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('bloom:android-back', onAndroidBack);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('bloom:android-back', onAndroidBack);
    };
  }, [open, onClose]);

  if (!open) return null;

  const navigateTo = (tab) => {
    setActiveTab(tab);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Everything navigation sheet"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--bloom-surface)',
          borderColor: 'var(--bloom-border)',
          color: 'var(--bloom-text)',
        }}
        className="animate-sheet-up w-full max-w-lg max-h-[84dvh] overflow-y-auto rounded-t-[30px] border-t border-x px-5 pt-3 pb-safe shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Everything menu"
          className="w-full flex justify-center py-1.5 mb-2 cursor-pointer"
        >
          <span
            style={{ backgroundColor: 'var(--bloom-border)' }}
            className="w-10 h-1.5 rounded-full opacity-90"
          />
        </button>

        {/* Sheet Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl font-medium tracking-tight">Everything</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            style={{
              backgroundColor: 'var(--bloom-surface-alt)',
              color: 'var(--bloom-muted)',
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section 1: Everything Pastel Squircle Grid */}
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {EVERYTHING_TILES.map((tile, idx) => {
            const Icon = tile.icon;
            const isActive = activeTab === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => navigateTo(tile.id)}
                style={{ animationDelay: `${idx * 24}ms` }}
                className="animate-tile-3d flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
              >
                <span
                  style={{ backgroundColor: tile.bg, color: tile.color }}
                  className={`w-[56px] h-[56px] rounded-[20px] flex items-center justify-center shadow-xs transition-all ${
                    isActive
                      ? 'ring-2 ring-[var(--bloom-accent)] ring-offset-2 ring-offset-[var(--bloom-surface)] scale-[1.03]'
                      : 'group-hover:scale-[1.04]'
                  }`}
                >
                  <Icon className="w-6 h-6" strokeWidth={1.9} />
                </span>
                <span className="text-[11px] font-medium leading-tight text-center">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Section 2: Life areas */}
        <div
          style={{ borderColor: 'var(--bloom-border)' }}
          className="mt-6 pt-5 border-t space-y-3.5"
        >
          <p
            style={{ color: 'var(--bloom-muted)' }}
            className="text-xs font-semibold uppercase tracking-[0.14em]"
          >
            Life areas
          </p>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4">
            {LIFE_AREA_TILES.map((area, idx) => {
              const Icon = area.icon;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => navigateTo(area.tab)}
                  style={{ animationDelay: `${(idx + 11) * 24}ms` }}
                  className="animate-tile-3d flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-transform"
                >
                  <span
                    style={{ backgroundColor: area.bg, color: area.color }}
                    className="w-[56px] h-[56px] rounded-[20px] flex items-center justify-center shadow-xs transition-all group-hover:scale-[1.04]"
                  >
                    <Icon className="w-6 h-6" strokeWidth={1.9} />
                  </span>
                  <span className="text-[11px] font-medium leading-tight text-center">
                    {area.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Discreet Utility Row (Work Hub, Switch Person, Install App, Feedback) */}
        <div
          style={{ borderColor: 'var(--bloom-border)' }}
          className="mt-6 pt-4 pb-4 border-t flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            onClick={() => navigateTo('work')}
            style={{
              backgroundColor: 'var(--bloom-surface-alt)',
              color: 'var(--bloom-text)',
            }}
            className="px-3 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Briefcase className="w-3.5 h-3.5 opacity-80" />
            <span>Work Hub</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              switchUserSession();
            }}
            style={{
              backgroundColor: 'var(--bloom-surface-alt)',
              color: 'var(--bloom-text)',
            }}
            className="px-3 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <UserRoundPlus className="w-3.5 h-3.5 opacity-80" />
            <span>Switch user</span>
          </button>
          {!isStandalone && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenInstall?.();
              }}
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                color: 'var(--bloom-text)',
              }}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 opacity-80" />
              <span>Install app</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFeedback?.();
            }}
            style={{
              backgroundColor: 'var(--bloom-surface-alt)',
              color: 'var(--bloom-text)',
            }}
            className="px-3 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquareHeart className="w-3.5 h-3.5 opacity-80" />
            <span>Feedback</span>
          </button>
        </div>
      </div>
    </div>
  );
}
