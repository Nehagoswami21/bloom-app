import { useEffect, useRef, useState } from 'react';
import { BookOpen, Dices, Plus, Sparkles } from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import {
  BookCoverArt,
  BookSpine3D,
  ShelfEditStrip,
} from '../components/widgets/LibraryShelfWidget';

const SPINE_COLORS = [
  '#6F9277',
  '#C4826D',
  '#8E77B2',
  '#6C93B5',
  '#C99B3B',
  '#A66E5E',
];

export default function Library() {
  const {
    data,
    addBook,
    updateBook,
    updateBookProgress,
    setBookStatus,
    deleteBook,
  } = useBloom();

  const bookcaseRef = useRef(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState(280);
  const [status, setStatus] = useState('reading');
  const [spineColor, setSpineColor] = useState(SPINE_COLORS[0]);
  const [pickedBookId, setPickedBookId] = useState(null);
  const [openBookId, setOpenBookId] = useState(null);

  const readingNow = data.readingList.filter((b) => b.status === 'reading');
  const queuedBooks = data.readingList.filter((b) => b.status === 'queued');
  const finishedBooks = data.readingList.filter((b) => b.status === 'finished');

  const pickedBook = queuedBooks.find((b) => b.id === pickedBookId) || null;
  const openBook = data.readingList.find((b) => b.id === openBookId) || null;

  useEffect(() => {
    if (!openBookId) return undefined;
    const handleOutside = (e) => {
      if (bookcaseRef.current && !bookcaseRef.current.contains(e.target)) {
        setOpenBookId(null);
      }
    };
    const onAndroidBack = (e) => {
      e.preventDefault();
      setOpenBookId(null);
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('bloom:android-back', onAndroidBack);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('bloom:android-back', onAndroidBack);
    };
  }, [openBookId]);

  const toggleBook = (bookId) => {
    setOpenBookId((prev) => (prev === bookId ? null : bookId));
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addBook({
      title,
      author,
      totalPages,
      status,
      spineColor,
    });
    setTitle('');
    setAuthor('');
  };

  const handlePickRandom = () => {
    if (queuedBooks.length === 0) return;
    const pool =
      queuedBooks.length > 1
        ? queuedBooks.filter((b) => b.id !== pickedBookId)
        : queuedBooks;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPickedBookId(chosen.id);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#9CA3AF] font-medium">
            Cozy Bookshelf
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#F3F4F6] mt-1">
            Library
          </h1>
        </div>

        <button
          type="button"
          onClick={handlePickRandom}
          disabled={queuedBooks.length === 0}
          className="self-start sm:self-auto min-h-[46px] px-5 rounded-2xl bg-[#5C3D2E] hover:bg-[#492F23] disabled:opacity-45 text-[#FAF5EC] text-sm font-medium flex items-center gap-2 shadow-bloom-sm transition-colors cursor-pointer"
        >
          <Dices className="w-4 h-4" />
          <span>Pick my next read</span>
        </button>
      </header>

      {/* Randomizer Spotlight */}
      {pickedBook && (
        <div className="rounded-3xl bg-[#1B1D22] border border-[#E9C46A]/40 p-5 shadow-bloom flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#E9C46A]/15 flex items-center justify-center text-[#E9C46A] shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E9C46A]">
                Your next read awaits
              </p>
              <h2 className="font-serif text-xl font-medium text-[#F3F4F6] mt-0.5">
                {pickedBook.title}
              </h2>
              <p className="text-xs text-[#9CA3AF]">
                by {pickedBook.author} · {pickedBook.totalPages} pages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOpenBookId(pickedBook.id)}
              className="min-h-[42px] px-4 rounded-2xl bg-white/[0.06] hover:bg-white/10 border border-[#2A2D35] text-[#F3F4F6] text-sm font-medium cursor-pointer"
            >
              Swing open cover
            </button>
            <button
              type="button"
              onClick={() => {
                setBookStatus(pickedBook.id, 'reading');
                setPickedBookId(null);
                setOpenBookId(pickedBook.id);
              }}
              className="min-h-[42px] px-4 rounded-2xl bg-[#5F7F66] hover:bg-[#506C56] text-white text-sm font-medium cursor-pointer"
            >
              Start reading
            </button>
          </div>
        </div>
      )}

      {/* Deep Walnut Wooden Bookcase */}
      <section
        ref={bookcaseRef}
        onClick={() => openBookId && setOpenBookId(null)}
        className="rounded-3xl bg-gradient-to-b from-[#5C3D2E] to-[#3E2723] border-4 border-[#4A3024] p-5 sm:p-7 shadow-bloom space-y-8 text-[#FAF4EB]"
      >
        {/* Upper Shelf: Reading Now (Full Front Covers) + Queued 3D Spines */}
        <div className="space-y-4">
          <div
            className="flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-[#EAD2B5]" />
              <h2 className="font-serif text-2xl font-medium text-[#FFF8EE]">Reading now</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-black/25 text-xs font-semibold text-[#EAD9C5]">
              {readingNow.length} open
            </span>
          </div>

          {readingNow.length === 0 ? (
            <div className="rounded-2xl bg-black/20 border border-dashed border-[#8E6954]/50 p-6 text-center text-sm text-[#DFCBB3]">
              No books open on the upper shelf — tap any spine below to swing it open.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {readingNow.map((book) => {
                const total = book.totalPages || 250;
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
                    className={`group rounded-2xl border p-4 flex items-center gap-4 text-left shadow-md transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#5E3E2E] border-[#E9C46A]/65 ring-1 ring-[#E9C46A]/35'
                        : 'bg-[#4B3124]/85 hover:bg-[#553829] border-[#77523E]/60'
                    }`}
                  >
                    <BookCoverArt book={book} size="sm" />

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div>
                        <h3 className="font-serif text-lg sm:text-xl font-medium text-[#FFF8EE] leading-snug line-clamp-2">
                          {book.title}
                        </h3>
                        <p className="text-xs text-[#D7C1A8] mt-0.5 truncate">{book.author}</p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-medium text-[#EAD9C5]">
                          <span>
                            Page {current} of {total}
                          </span>
                          <span className="font-semibold text-[#F7DC94]">{pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-black/30 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#E9C46A] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <span className="inline-block text-[11px] font-medium text-[#D8BFA3] group-hover:text-[#FFF8EE]">
                        {isSelected ? 'Editing below shelf ↓' : 'Tap cover to log pages →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Edit strip when a Reading Now book is selected */}
          {openBook && openBook.status === 'reading' && (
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

          {/* Upper Wooden Shelf Plank */}
          <div className="h-4 rounded-xl bg-gradient-to-b from-[#7E543D] to-[#4A3024] shadow-[0_10px_18px_-6px_rgba(18,8,4,0.7)] border-t border-[#9B6D52]/50" />
        </div>

        {/* Lower Shelf: Finished & Queued 3D Rotating Spines */}
        <div className="space-y-3">
          <div
            className="flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#FFF8EE]">
                Finished &amp; Up Next Shelf
              </h2>
              <p className="text-xs text-[#D7C1A8] mt-0.5">
                Click any spine to rotate its illustrated cover forward in 3D — click again to fold back
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-black/25 text-xs font-semibold text-[#EAD9C5]">
              {finishedBooks.length} finished
            </span>
          </div>

          {finishedBooks.length === 0 && queuedBooks.length === 0 ? (
            <div className="rounded-2xl bg-black/20 border border-dashed border-[#8E6954]/50 p-6 text-center text-sm text-[#DFCBB3]">
              Completed and queued books appear as rotating 3D spines here.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-end gap-2.5 overflow-x-auto pt-5 px-2 min-h-[212px]">
                {[...finishedBooks, ...queuedBooks].map((book, idx) => {
                  const heights = [174, 162, 184, 168, 158];
                  return (
                    <BookSpine3D
                      key={book.id}
                      book={book}
                      isOpen={openBookId === book.id}
                      onToggle={toggleBook}
                      size="lg"
                      heightPx={heights[idx % heights.length]}
                    />
                  );
                })}
              </div>

              {/* Lower Wooden Shelf Plank */}
              <div className="h-4 rounded-xl bg-gradient-to-b from-[#7E543D] to-[#4A3024] shadow-[0_10px_18px_-6px_rgba(18,8,4,0.75)] border-t border-[#9B6D52]/50" />

              {/* Edit / Log pages action strip right beneath the shelf */}
              {openBook && openBook.status !== 'reading' && (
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
            </div>
          )}
        </div>
      </section>

      {/* Up Next Queue + Add Book Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-6 rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-[#F3F4F6]">Want to Read (TBR)</h2>
            <span className="text-xs font-medium text-[#9CA3AF]">{queuedBooks.length} queued</span>
          </div>

          {queuedBooks.length === 0 ? (
            <p className="rounded-2xl bg-[#141518] border border-dashed border-[#2A2D35] p-5 text-center text-sm text-[#9CA3AF]">
              Your reading queue is empty.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {queuedBooks.map((book) => (
                <li key={book.id}>
                  <button
                    type="button"
                    onClick={() => setOpenBookId(book.id)}
                    className="w-full rounded-2xl bg-[#141518] hover:bg-[#202329] border border-[#2A2D35] px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-3.5 h-9 rounded-full shrink-0"
                        style={{ backgroundColor: book.spineColor || '#6C93B5' }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#F3F4F6] truncate">{book.title}</p>
                        <p className="text-xs text-[#9CA3AF] truncate">
                          {book.author} · {book.totalPages}p
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#6C9BF5] shrink-0">
                      Swing open →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <form
          onSubmit={handleAddBook}
          className="lg:col-span-6 rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-3.5"
        >
          <h2 className="font-serif text-xl font-medium text-[#F3F4F6]">Add to Bookshelf</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Book title..."
              aria-label="Book title"
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none"
            />
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author..."
              aria-label="Book author"
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Total pages
              </span>
              <input
                type="number"
                min={20}
                max={2000}
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
                Shelf
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full min-h-[44px] px-3 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none"
              >
                <option value="reading">Reading now</option>
                <option value="queued">Want to read</option>
                <option value="finished">Finished</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {SPINE_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setSpineColor(hex)}
                  aria-label="Choose book cover color"
                  className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                    spineColor === hex ? 'ring-2 ring-offset-2 ring-[#6C9BF5] scale-110' : 'opacity-75'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-2xl bg-[#5C3D2E] hover:bg-[#492F23] text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add book</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
