import { useEffect, useRef, useState } from 'react';
import { BookOpenCheck, Maximize2, Plus, Trash2, X } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';

const COVER_MOTIFS = ['botanical', 'sun', 'arch', 'stars'];

export function BookCoverArt({ book, size = 'sm', showRibbon = true }) {
  const base = book.spineColor || '#C46B5E';
  const motifIdx =
    Math.abs(
      (book.title || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
    ) % COVER_MOTIFS.length;
  const motif = COVER_MOTIFS[motifIdx];

  const isLarge = size === 'lg';
  const isFill = size === 'fill';

  return (
    <div
      style={{
        background: `linear-gradient(148deg, ${base} 0%, ${base}dd 62%, rgba(18,10,6,0.5) 100%)`,
        backgroundColor: base,
      }}
      className={`relative overflow-hidden rounded-r-lg rounded-l-[3px] shadow-[6px_8px_18px_rgba(0,0,0,0.48)] select-none flex flex-col justify-between text-[#FFF8EE] ${
        isFill
          ? 'w-full h-full p-2.5'
          : isLarge
          ? 'w-32 sm:w-36 aspect-[2/3] p-3.5'
          : 'w-20 sm:w-22 aspect-[2/3] p-2 shrink-0'
      }`}
    >
      {/* Left binding crease shadow */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/40 via-white/15 to-transparent pointer-events-none"
      />
      {/* Top-right warm paper sheen */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_62%)] pointer-events-none"
      />
      {/* Red ribbon bookmark */}
      {showRibbon && (
        <div
          aria-hidden="true"
          className={`absolute top-0 right-2 bg-[#D64545] shadow-xs ${
            isLarge ? 'w-2 h-8' : 'w-1.5 h-5'
          }`}
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)' }}
        />
      )}

      {/* Gold-foil inner frame + geometric/botanical motif */}
      <div className="relative z-10 h-full border border-[#F5E0B5]/35 rounded-[3px] flex flex-col justify-between p-1.5">
        <div className="flex items-center justify-center opacity-75">
          {motif === 'botanical' && (
            <svg viewBox="0 0 28 18" className="w-6 h-3.5" aria-hidden="true">
              <path d="M14 16 V4" stroke="#F8E7C2" strokeWidth="1.2" fill="none" />
              <path d="M14 12 Q8 10 6 5 Q11 5 14 11 Z" fill="#F8E7C2" opacity="0.85" />
              <path d="M14 9 Q20 7 22 2 Q17 2 14 8 Z" fill="#F8E7C2" opacity="0.7" />
            </svg>
          )}
          {motif === 'sun' && (
            <svg viewBox="0 0 28 18" className="w-6 h-3.5" aria-hidden="true">
              <circle cx="14" cy="11" r="4.5" fill="none" stroke="#F8E7C2" strokeWidth="1.2" />
              <path d="M6 15 H22" stroke="#F8E7C2" strokeWidth="1" opacity="0.75" />
            </svg>
          )}
          {motif === 'arch' && (
            <svg viewBox="0 0 28 18" className="w-6 h-3.5" aria-hidden="true">
              <path
                d="M7 16 V9 A7 7 0 0 1 21 9 V16"
                fill="none"
                stroke="#F8E7C2"
                strokeWidth="1.2"
              />
              <circle cx="14" cy="9" r="2" fill="#F8E7C2" opacity="0.8" />
            </svg>
          )}
          {motif === 'stars' && (
            <svg viewBox="0 0 28 18" className="w-6 h-3.5" aria-hidden="true">
              <circle cx="9" cy="9" r="1.2" fill="#F8E7C2" />
              <circle cx="14" cy="6" r="1.8" fill="#F8E7C2" />
              <circle cx="19" cy="10" r="1.2" fill="#F8E7C2" />
            </svg>
          )}
        </div>

        <p
          className={`font-serif font-medium text-center px-0.5 text-[#FFFBF2] ${
            isLarge
              ? 'text-xs sm:text-[13px] leading-[1.2] line-clamp-5'
              : isFill
              ? 'text-[9.5px] leading-[1.2] line-clamp-5'
              : 'text-[9.5px] leading-[1.18] line-clamp-4'
          }`}
        >
          {book.title}
        </p>

        <div className="text-center">
          <div className="w-4 h-[1px] bg-[#F5E0B5]/45 mx-auto mb-0.5" />
          <p className="text-[7.5px] uppercase tracking-wider text-[#FFF8EE]/85 truncate">
            {book.author}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * In-place 3D spine-to-cover rotating book on a wooden plank.
 * Closed: narrow vertical spine with rotated title, gold foil bands & 3D shading.
 * Open: widens slot smoothly, keeps spine on left hinge, swings illustrated cover to viewer.
 */
export function BookSpine3D({ book, isOpen, onToggle, size = 'md', heightPx = 112 }) {
  const spineBase = book.spineColor || '#C4826D';
  const closedW = size === 'lg' ? 50 : 38;
  const openW = size === 'lg' ? 148 : 114;
  const coverHeight = isOpen ? Math.max(heightPx, size === 'lg' ? 196 : 152) : heightPx;

  return (
    <div
      style={{
        width: `${isOpen ? openW : closedW}px`,
        height: `${coverHeight}px`,
        perspective: '1000px',
      }}
      className={`book-3d-stage relative shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen ? 'z-20 -translate-y-1.5' : 'z-10 hover:-translate-y-1.5'
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle(book.id);
        }}
        aria-expanded={isOpen}
        aria-label={`${book.title} — ${isOpen ? 'fold back onto shelf' : 'rotate cover open'}`}
        className="relative w-full h-full block text-left cursor-pointer focus:outline-none"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Left Spine Face (full spine when closed -> narrow left hinge strip when open) */}
        <div
          style={{
            width: isOpen ? '14px' : '100%',
            backgroundColor: spineBase,
            backgroundImage:
              'linear-gradient(90deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 38%, rgba(0,0,0,0.32) 100%)',
          }}
          className="absolute inset-y-0 left-0 rounded-t-[4px] rounded-b-[2px] shadow-[3px_0_10px_rgba(0,0,0,0.38)] border-l border-white/25 overflow-hidden flex flex-col items-center justify-between py-2.5 px-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          {/* Gold foil top band */}
          <span className="w-[70%] h-[2px] rounded-full bg-[#F1D28A]/80 shrink-0" />

          {/* Vertical Spine Title (fades nicely as spine swings into left hinge) */}
          <span
            className={`font-serif font-medium text-[#FFF8EE] leading-tight truncate text-center transition-opacity duration-200 ${
              size === 'lg' ? 'text-[10.5px] max-h-[138px] py-1' : 'text-[8.5px] max-h-[82px] py-0.5'
            } ${isOpen ? 'opacity-0' : 'opacity-100'}`}
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            {book.title}
          </span>

          {/* Gold foil bottom band */}
          <span className="w-[70%] h-[2px] rounded-full bg-[#F1D28A]/80 shrink-0" />
        </div>

        {/* Swinging Front Cover (hinged from the right side of the left spine edge) */}
        <div
          style={{
            left: '12px',
            right: 0,
            transformOrigin: 'left center',
            transform: isOpen ? 'rotateY(0deg)' : 'rotateY(-84deg)',
            opacity: isOpen ? 1 : 0,
            pointerEvents: isOpen ? 'auto' : 'none',
          }}
          className="book-3d-pivot absolute inset-y-0"
        >
          <BookCoverArt book={book} size="fill" showRibbon={isOpen} />
        </div>
      </button>
    </div>
  );
}

export function ShelfEditStrip({
  book,
  onUpdateProgress,
  onSetStatus,
  onUpdateNotes,
  onDelete,
  onClose,
  darkSurface = true,
}) {
  if (!book) return null;
  const total = book.totalPages || 250;
  const current = book.currentPage || 0;
  const pct = Math.round((current / total) * 100);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 transition-all ${
        darkSurface
          ? 'bg-black/30 border-[#8C644C]/55 text-[#FFF8EE]'
          : 'bg-[#FAF5EB] border-[#E5DACB] text-[#2B211A]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpenCheck className="w-4 h-4 text-[#E9C46A] shrink-0" />
          <div className="min-w-0">
            <p className="font-serif text-sm sm:text-base font-medium truncate">
              {book.title}
            </p>
            <p className={`text-[11px] truncate ${darkSurface ? 'text-[#DEC7AD]' : 'text-[#7B6A5C]'}`}>
              Edit / Log pages · by {book.author}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'queued', label: 'Want to read' },
            { id: 'reading', label: 'Reading' },
            { id: 'finished', label: 'Finished' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSetStatus(book.id, opt.id)}
              className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                book.status === opt.id
                  ? 'bg-[#E9C46A] text-[#281C15]'
                  : darkSurface
                  ? 'bg-white/10 text-[#E5D5C0] hover:bg-white/15'
                  : 'bg-black/5 text-[#5D4E42] hover:bg-black/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onDelete(book.id);
              onClose();
            }}
            aria-label="Remove book"
            className="w-8 h-8 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 flex items-center justify-center cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book"
            className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer ${
              darkSurface
                ? 'bg-white/10 hover:bg-white/20 text-[#FFF8EE]'
                : 'bg-black/5 hover:bg-black/10 text-[#2B211A]'
            }`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span>
              Page {current} of {total}
            </span>
            <span className="text-[#E9C46A] font-semibold">{pct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={total}
            value={current}
            onChange={(e) => onUpdateProgress(book.id, Number(e.target.value))}
            aria-label={`Log pages for ${book.title}`}
            className="w-full bloom-slider cursor-pointer"
          />
        </div>

        <div className="md:col-span-6">
          <input
            type="text"
            value={book.notes || ''}
            onChange={(e) => onUpdateNotes(book.id, { notes: e.target.value })}
            placeholder="Quick reading note or quote..."
            className={`w-full min-h-[38px] px-3 rounded-xl border text-xs focus:outline-none ${
              darkSurface
                ? 'bg-black/25 border-white/15 text-[#FFF8EE] placeholder:text-[#DEC7AD]/60'
                : 'bg-white border-[#E5DACB] text-[#2B211A] placeholder:text-[#7B6A5C]'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export default function LibraryShelfWidget() {
  const {
    data,
    addBook,
    updateBook,
    updateBookProgress,
    setBookStatus,
    deleteBook,
    setActiveTab,
  } = useBloom();

  const shelfRef = useRef(null);
  const [openBookId, setOpenBookId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newPages, setNewPages] = useState(280);

  const readingNow = data.readingList.filter((b) => b.status === 'reading');
  const queuedBooks = data.readingList.filter((b) => b.status === 'queued');
  const finishedBooks = data.readingList.filter((b) => b.status === 'finished');

  const baselineFinished = data.profile?.finishedBooksBaseline ?? 7;
  const totalFinishedYear = baselineFinished + finishedBooks.length;
  const yearlyGoal = data.profile?.readingGoalYear || 24;
  const goalPct = Math.min(100, Math.round((totalFinishedYear / yearlyGoal) * 100));

  const openBook = data.readingList.find((b) => b.id === openBookId) || null;

  // Clicking outside the shelf folds any pulled-open book smoothly back into its spine
  useEffect(() => {
    if (!openBookId) return undefined;
    const handleOutside = (e) => {
      if (shelfRef.current && !shelfRef.current.contains(e.target)) {
        setOpenBookId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openBookId]);

  const toggleBook = (bookId) => {
    setOpenBookId((prev) => (prev === bookId ? null : bookId));
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addBook({
      title: newTitle,
      author: newAuthor,
      totalPages: newPages,
      status: 'reading',
      spineColor: '#6F9277',
    });
    setNewTitle('');
    setNewAuthor('');
    setShowAdd(false);
  };

  return (
    <section
      ref={shelfRef}
      onClick={() => openBookId && setOpenBookId(null)}
      className="rounded-2xl bg-gradient-to-b from-[#5C3D2E] to-[#3E2723] border border-[#6E4B3A] p-5 shadow-bloom flex flex-col justify-between gap-4 text-[#FAF4EB]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-baseline gap-3 flex-wrap">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#FFF8EE]">
            Library
          </h2>
          <span className="text-xs font-medium text-[#DEC7AD]">
            {totalFinishedYear} finished this year · tap any spine to open
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            aria-label="Quick add book"
            className="w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 border border-white/15 flex items-center justify-center text-[#FFF8EE] cursor-pointer"
          >
            {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            aria-label="Open full Library page"
            title="Open full Library"
            className="w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 border border-white/15 flex items-center justify-center text-[#FFF8EE] cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleQuickAdd}
          onClick={(e) => e.stopPropagation()}
          className="rounded-xl bg-black/25 border border-white/15 p-3 flex flex-wrap gap-2"
        >
          <input
            type="text"
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Book title..."
            className="flex-1 min-w-[140px] min-h-[38px] px-3 rounded-lg bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/60 focus:outline-none"
          />
          <input
            type="text"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            placeholder="Author"
            className="w-32 min-h-[38px] px-3 rounded-lg bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/60 focus:outline-none"
          />
          <input
            type="number"
            min={20}
            value={newPages}
            onChange={(e) => setNewPages(e.target.value)}
            className="w-20 min-h-[38px] px-2.5 rounded-lg bg-white/10 border border-white/15 text-xs text-white"
          />
          <button
            type="submit"
            className="min-h-[38px] px-3.5 rounded-lg bg-[#E9C46A] text-[#2F2118] text-xs font-semibold cursor-pointer"
          >
            Add
          </button>
        </form>
      )}

      {/* TOP SHELF: Reading Now Covers + Rotating TBR Spines + Potted Plant */}
      <div>
        <div className="flex items-end justify-between gap-3 overflow-x-auto pb-1 pt-2 px-1">
          <div className="flex items-end gap-3.5 shrink-0">
            {readingNow.slice(0, 2).map((book) => {
              const total = book.totalPages || 280;
              const current = book.currentPage || 0;
              const pct = Math.round((current / total) * 100);
              const isSelected = openBookId === book.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBook(book.id);
                  }}
                  className={`group flex items-center gap-3 text-left rounded-xl p-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-black/35 ring-1 ring-[#E9C46A]/60'
                      : 'bg-black/15 hover:bg-black/25'
                  }`}
                >
                  <BookCoverArt book={book} />
                  <div className="w-24 sm:w-28 space-y-1">
                    <p className="font-serif text-xs sm:text-sm font-medium text-[#FFF8EE] leading-tight line-clamp-2">
                      {book.title}
                    </p>
                    <p className="text-[11px] text-[#DEC7AD]">
                      Page {current} of {total}
                    </p>
                    <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#E9C46A]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Standing TBR 3D rotating spines */}
            <div className="flex items-end gap-1.5 pl-1">
              {queuedBooks.slice(0, 4).map((book, idx) => (
                <BookSpine3D
                  key={book.id}
                  book={book}
                  isOpen={openBookId === book.id}
                  onToggle={toggleBook}
                  size="md"
                  heightPx={idx % 2 === 0 ? 110 : 102}
                />
              ))}
            </div>
          </div>

          {/* Small Green Potted Plant */}
          <svg viewBox="0 0 56 64" className="w-12 h-14 shrink-0 hidden sm:block" aria-hidden="true">
            <path d="M28 38 Q16 20 8 24 Q14 34 26 39 Z" fill="#6D9B74" />
            <path d="M28 37 Q38 18 48 22 Q42 33 30 39 Z" fill="#5D8B65" />
            <path d="M28 36 Q24 12 28 6 Q34 14 29 36 Z" fill="#7FB086" />
            <path d="M16 38 L40 38 L36 60 L20 60 Z" fill="#C67B62" />
            <rect x="14" y="35" width="28" height="5" rx="2" fill="#D58B72" />
          </svg>
        </div>

        {/* 3D Walnut Shelf Plank 1 */}
        <div className="h-3.5 rounded-lg bg-gradient-to-b from-[#7E543D] to-[#4A3024] shadow-[0_8px_14px_rgba(12,6,3,0.65)] border-t border-[#9C6E54]/45" />
      </div>

      {/* BOTTOM SHELF: 3D Rotating Finished Spines + Goal Frame + Candle + Black Cat */}
      <div>
        <div className="flex items-end justify-between gap-3 overflow-x-auto pb-1 pt-4 px-1">
          <div className="flex items-end gap-1.5 shrink-0">
            {finishedBooks.map((book, idx) => {
              const heights = [118, 108, 124, 112, 104];
              return (
                <BookSpine3D
                  key={book.id}
                  book={book}
                  isOpen={openBookId === book.id}
                  onToggle={toggleBook}
                  size="md"
                  heightPx={heights[idx % heights.length]}
                />
              );
            })}
          </div>

          {/* Right side decor: Framed Reading Goal Ring + Glowing Candle + Black Cat */}
          <div className="flex items-end gap-3 shrink-0 pr-1" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className="rounded-lg bg-[#2C1E18] border-2 border-[#8B6249] px-3 py-2 flex items-center gap-2 shadow-md hover:bg-[#36251D] transition-colors cursor-pointer"
            >
              <svg width="34" height="34" className="-rotate-90 shrink-0">
                <circle cx="17" cy="17" r="13" fill="none" stroke="#4D352B" strokeWidth="3.5" />
                <circle
                  cx="17"
                  cy="17"
                  r="13"
                  fill="none"
                  stroke="#E9C46A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 13}
                  strokeDashoffset={2 * Math.PI * 13 * (1 - goalPct / 100)}
                />
              </svg>
              <div className="text-left">
                <p className="text-[11px] font-semibold text-[#FFF8EE] leading-tight">
                  {totalFinishedYear} of {yearlyGoal}
                </p>
                <p className="text-[10px] text-[#DEC7AD]">in {new Date().getFullYear()}</p>
              </div>
            </button>

            <svg viewBox="0 0 36 52" className="w-7 h-10 shrink-0" aria-hidden="true">
              <circle cx="18" cy="14" r="13" fill="#FDE08B" opacity="0.22" />
              <path d="M18 6 Q22 13 18 18 Q14 13 18 6 Z" fill="#FDE07D" />
              <rect x="11" y="20" width="14" height="28" rx="2.5" fill="#FAF2E4" />
              <rect x="9" y="46" width="18" height="4" rx="1.5" fill="#8E6751" />
            </svg>

            <svg viewBox="0 0 54 62" className="w-11 h-12 shrink-0" aria-hidden="true">
              <path
                d="M38 56 Q50 54 48 40 Q47 34 42 36"
                fill="none"
                stroke="#151518"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <ellipse cx="26" cy="44" rx="13" ry="15" fill="#151518" />
              <circle cx="24" cy="23" r="10.5" fill="#151518" />
              <polygon points="15,18 15,7 22,14" fill="#151518" />
              <polygon points="33,18 33,7 26,14" fill="#151518" />
              <ellipse cx="20.5" cy="23" rx="1.8" ry="2.2" fill="#FDE047" />
              <ellipse cx="27.5" cy="23" rx="1.8" ry="2.2" fill="#FDE047" />
            </svg>
          </div>
        </div>

        {/* 3D Walnut Shelf Plank 2 */}
        <div className="h-3.5 rounded-lg bg-gradient-to-b from-[#7E543D] to-[#4A3024] shadow-[0_8px_14px_rgba(12,6,3,0.7)] border-t border-[#9C6E54]/45" />
      </div>

      {/* Inline "Edit / Log pages" action strip beneath the shelf when any book is pulled open */}
      {openBook && (
        <ShelfEditStrip
          book={openBook}
          onUpdateProgress={updateBookProgress}
          onSetStatus={setBookStatus}
          onUpdateNotes={updateBook}
          onDelete={deleteBook}
          onClose={() => setOpenBookId(null)}
          darkSurface
        />
      )}
    </section>
  );
}
