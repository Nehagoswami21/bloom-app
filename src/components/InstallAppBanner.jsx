import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';

const DISMISS_KEY = 'bloom_install_banner_dismissed_v1';

export function InstallGuideModal({ open, onClose }) {
  const { canPrompt, isIos, isInAppBrowser, triggerInstall } = usePwaInstall();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
      className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-2xl space-y-4 text-[#F3F4F6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#4B8BF5]/15 border border-[#4B8BF5]/30 flex items-center justify-center text-[#9EC4EE]">
              <Smartphone className="w-5 h-5" />
            </span>
            <div>
              <h2 id="install-guide-title" className="font-serif text-xl font-medium text-[#F9FAFB]">
                Install Bloom
              </h2>
              <p className="text-xs text-[#9CA3AF]">Add to your home screen — works offline</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install guide"
            className="w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/12 flex items-center justify-center text-[#9CA3AF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {canPrompt && (
          <button
            type="button"
            onClick={async () => {
              const res = await triggerInstall();
              if (res === 'accepted') onClose();
            }}
            className="w-full min-h-[46px] rounded-2xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Install Bloom Now</span>
          </button>
        )}

        {isInAppBrowser && (
          <div className="rounded-2xl bg-[#F59E0B]/12 border border-[#F59E0B]/35 p-3.5 space-y-2">
            <p className="text-xs font-semibold text-[#FDE68A] flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>You&apos;re inside an in-app browser (e.g. WhatsApp)</span>
            </p>
            <p className="text-xs text-[#E5E7EB] leading-relaxed">
              In-app browsers hide the Install button. Tap the <strong>⋮ menu</strong> at top-right and choose{' '}
              <strong>&ldquo;Open in Chrome&rdquo;</strong> (or copy the link below and paste it into Chrome/Safari).
            </p>
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[36px] px-3 rounded-xl bg-[#141518] border border-[#2A2D35] text-xs font-semibold text-[#F3F4F6] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#7ED493]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link copied!' : 'Copy Bloom link'}</span>
            </button>
          </div>
        )}

        {isIos ? (
          <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2.5 text-xs text-[#D1D5DB]">
            <p className="font-semibold text-[#F9FAFB]">On iPhone / iPad (Safari):</p>
            <ol className="space-y-2 list-decimal list-inside leading-relaxed">
              <li>
                Tap the <Share className="inline w-3.5 h-3.5 text-[#9EC4EE] mx-0.5" />{' '}
                <strong>Share</strong> button at the bottom of Safari.
              </li>
              <li>
                Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
              </li>
              <li>
                Tap <strong>Add</strong> at the top-right — Bloom appears like a native app!
              </li>
            </ol>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#141518] border border-[#2A2D35] p-4 space-y-2.5 text-xs text-[#D1D5DB]">
            <p className="font-semibold text-[#F9FAFB]">On Android (Chrome):</p>
            <ol className="space-y-2 list-decimal list-inside leading-relaxed">
              <li>
                Tap the <MoreVertical className="inline w-3.5 h-3.5 text-[#9EC4EE]" />{' '}
                <strong>3-dot menu</strong> in Chrome&apos;s top-right corner.
              </li>
              <li>
                Tap <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                <strong>&ldquo;Add to Home screen&rdquo;</strong>.
              </li>
              <li>
                Confirm <strong>Install</strong> — Bloom opens full-screen and updates automatically!
              </li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

export default function InstallAppBanner({ onOpenGuide, hidden = false }) {
  const { isStandalone, canPrompt, triggerInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (hidden || isStandalone || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed bottom-[86px] md:bottom-5 right-3 left-3 md:left-auto md:w-[340px] z-40 rounded-2xl bg-[#1B1D22] border border-[#4B8BF5]/40 p-3 shadow-2xl flex items-center justify-between gap-2.5 text-[#F3F4F6]">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-9 h-9 rounded-xl bg-[#4B8BF5]/15 border border-[#4B8BF5]/30 flex items-center justify-center text-[#9EC4EE] shrink-0">
          <Download className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#F9FAFB] truncate">Install Bloom app</p>
          <p className="text-[11px] text-[#9CA3AF] truncate">
            {canPrompt ? 'One tap · works offline' : 'Add to home screen'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={async () => {
            if (canPrompt) {
              const res = await triggerInstall();
              if (res === 'unavailable') onOpenGuide();
            } else {
              onOpenGuide();
            }
          }}
          className="min-h-[34px] px-3 rounded-xl bg-[#4B8BF5] hover:bg-[#3B7BE5] text-white text-xs font-semibold cursor-pointer"
        >
          {canPrompt ? 'Install' : 'How'}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install banner"
          className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-[#9CA3AF] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
