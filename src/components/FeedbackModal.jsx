import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Check, Copy, Mail, MessageSquareHeart, Share2, X } from 'lucide-react';
import { useBloom } from '../context/BloomContext';

const FEEDBACK_EMAIL = 'nehagoswamigoswami627@gmail.com';
const FEEDBACK_STORAGE_KEY = 'bloom_feedback_log_v1';

const RATINGS = [
  { id: 'Love it', emoji: '🌸' },
  { id: 'Good', emoji: '🙂' },
  { id: 'Okay', emoji: '😐' },
  { id: 'Needs work', emoji: '🤔' },
  { id: 'Bug', emoji: '🐛' },
];

const TOPICS = ['Feature idea', 'Bug report', 'Design / UI', 'General'];

export default function FeedbackModal({ open, onClose }) {
  const { data } = useBloom();
  const [rating, setRating] = useState('Love it');
  const [topic, setTopic] = useState('General');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const platform = Capacitor.isNativePlatform() ? `Android (${Capacitor.getPlatform()})` : 'Web Browser';
  const theme = data.profile?.roomTheme || 'midnight';
  const senderName = data.profile?.name || 'Bloom user';

  const buildFormattedBody = () => {
    const lines = [
      `Rating: ${rating}`,
      `Topic: ${topic}`,
      `From: ${contact.trim() || senderName}`,
      `Platform: ${platform} · Theme: ${theme}`,
      '',
      'Feedback:',
      message.trim(),
    ];
    return lines.join('\n');
  };

  const persistLocalFeedback = () => {
    if (!message.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || '[]');
      const entry = {
        id: Date.now().toString(36),
        rating,
        topic,
        message: message.trim(),
        contact: contact.trim(),
        date: new Date().toISOString(),
      };
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify([entry, ...existing].slice(0, 20)));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSendEmail = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    persistLocalFeedback();
    const subject = encodeURIComponent(`[Bloom Feedback] ${topic} — ${rating}`);
    const body = encodeURIComponent(buildFormattedBody());
    window.location.href = `mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`;
    setStatusNotice('Opening your email app — thank you for sharing!');
  };

  const handleNativeShare = async () => {
    if (!message.trim()) return;
    persistLocalFeedback();
    const formatted = buildFormattedBody();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Bloom Feedback (${topic})`,
          text: formatted,
        });
        setStatusNotice('Thank you for sharing your feedback!');
        return;
      } catch {
        // User cancelled share sheet
      }
    }
    handleCopy();
  };

  const handleCopy = async () => {
    if (!message.trim()) return;
    persistLocalFeedback();
    const formatted = buildFormattedBody();
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setStatusNotice('Feedback copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatusNotice('Saved locally.');
    }
  };

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--bloom-surface)',
          borderColor: 'var(--bloom-border)',
          color: 'var(--bloom-text)',
        }}
        className="w-full max-w-lg rounded-3xl border p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#E58D9D]/15 border border-[#E58D9D]/30 flex items-center justify-center text-[#E58D9D] shrink-0">
              <MessageSquareHeart className="w-5 h-5" />
            </span>
            <div>
              <h2 id="feedback-modal-title" className="font-serif text-2xl font-medium leading-tight">
                Share Feedback
              </h2>
              <p style={{ color: 'var(--bloom-muted)' }} className="text-xs mt-0.5">
                Help make Bloom calmer &amp; better for you
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="w-9 h-9 rounded-xl hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSendEmail} className="space-y-4">
          {/* Rating Pills */}
          <div>
            <span
              style={{ color: 'var(--bloom-muted)' }}
              className="text-[11px] font-semibold uppercase tracking-wider block mb-2"
            >
              How does Bloom feel?
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {RATINGS.map((item) => {
                const selected = rating === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRating(item.id)}
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--bloom-accent)',
                            borderColor: 'var(--bloom-accent)',
                            color: '#FFFFFF',
                          }
                        : {
                            backgroundColor: 'var(--bloom-bg)',
                            borderColor: 'var(--bloom-border)',
                          }
                    }
                    className="py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-all cursor-pointer"
                  >
                    <span className="text-base leading-none">{item.emoji}</span>
                    <span className="truncate max-w-full">{item.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Pills */}
          <div>
            <span
              style={{ color: 'var(--bloom-muted)' }}
              className="text-[11px] font-semibold uppercase tracking-wider block mb-2"
            >
              Topic
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => {
                const selected = topic === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--bloom-accent)',
                            color: '#FFFFFF',
                            borderColor: 'var(--bloom-accent)',
                          }
                        : {
                            backgroundColor: 'var(--bloom-bg)',
                            borderColor: 'var(--bloom-border)',
                          }
                    }
                    className="px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message */}
          <label className="block">
            <span
              style={{ color: 'var(--bloom-muted)' }}
              className="text-[11px] font-semibold uppercase tracking-wider"
            >
              Your feedback
            </span>
            <textarea
              rows={4}
              required
              autoFocus
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share an idea, bug you noticed, or anything that felt confusing..."
              style={{
                backgroundColor: 'var(--bloom-bg)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1.5 w-full p-3.5 rounded-2xl border text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#6C9BF5]/40"
            />
          </label>

          {/* Optional Contact */}
          <label className="block">
            <span
              style={{ color: 'var(--bloom-muted)' }}
              className="text-[11px] font-semibold uppercase tracking-wider"
            >
              Reply contact (optional)
            </span>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Your name or email if you'd like a reply"
              style={{
                backgroundColor: 'var(--bloom-bg)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="mt-1.5 w-full min-h-[42px] px-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#6C9BF5]/40"
            />
          </label>

          {statusNotice && (
            <p className="text-xs font-medium text-[#7CC49E] bg-[#7CC49E]/10 border border-[#7CC49E]/25 rounded-xl px-3.5 py-2">
              {statusNotice}
            </p>
          )}

          {/* Submit Actions */}
          <div className="flex flex-wrap gap-2 pt-1">
            {canShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={!message.trim()}
                style={{ backgroundColor: 'var(--bloom-accent)' }}
                className="flex-1 min-w-[140px] min-h-[44px] px-4 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-45 hover:opacity-95 transition-opacity cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Share via App</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!message.trim()}
              style={
                !canShare
                  ? { backgroundColor: 'var(--bloom-accent)', color: '#FFFFFF' }
                  : {
                      backgroundColor: 'var(--bloom-bg)',
                      borderColor: 'var(--bloom-border)',
                    }
              }
              className={`flex-1 min-w-[130px] min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer ${
                canShare ? 'border hover:opacity-90' : 'text-white hover:opacity-95'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Send Email</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={!message.trim()}
              style={{
                backgroundColor: 'var(--bloom-bg)',
                borderColor: 'var(--bloom-border)',
              }}
              aria-label="Copy feedback text"
              title="Copy feedback text"
              className="min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#7CC49E]" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
