import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, StickyNote, Trash2, X } from 'lucide-react';
import { PASTEL_THEMES, useBloom } from '../context/BloomContext';

export default function Notes() {
  const { data, addNote, updateNote, deleteNote } = useBloom();

  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [color, setColor] = useState('butter');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editColor, setEditColor] = useState('butter');

  const allTags = useMemo(() => {
    const tagSet = new Set();
    data.notes.forEach((n) => (n.tags || []).forEach((t) => tagSet.add(t)));
    return ['All', ...Array.from(tagSet)];
  }, [data.notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.notes.filter((note) => {
      const matchesTag = selectedTag === 'All' || (note.tags || []).includes(selectedTag);
      const matchesQuery =
        !q ||
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        (note.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [data.notes, search, selectedTag]);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    addNote({
      title,
      content,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      color,
    });
    setTitle('');
    setContent('');
    setTagsInput('');
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditTags((note.tags || []).join(', '));
    setEditColor(note.color || 'butter');
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!editingId) return;
    updateNote(editingId, {
      title: editTitle.trim() || 'Untitled note',
      content: editContent.trim(),
      tags: editTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      color: editColor,
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.14em] text-[#85796B] font-medium">
          Notes &amp; Snippets
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#2F2A25] mt-1">
          Things worth keeping
        </h1>
      </header>

      {/* Add Note Form */}
      <form
        onSubmit={handleAddNote}
        className="rounded-3xl bg-white border border-[#EDE6DB] p-5 sm:p-6 shadow-bloom space-y-3.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            aria-label="Note title"
            className="min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#B6CEB1]"
          />
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="Tags (comma separated, e.g., Recipes, Cozy)"
            aria-label="Note tags"
            className="min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Jot down a quote, recipe, reminder, or idea..."
          aria-label="Note content"
          className="w-full p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#B6CEB1]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {Object.entries(PASTEL_THEMES).map(([key, theme]) => (
              <button
                key={key}
                type="button"
                onClick={() => setColor(key)}
                aria-label={`Use ${theme.label} tint`}
                className={`w-7 h-7 rounded-full ${theme.dot} cursor-pointer ${
                  color === key ? 'ring-2 ring-offset-2 ring-[#2F2A25] scale-110' : 'opacity-70'
                }`}
              />
            ))}
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-2xl bg-[#5F7F66] hover:bg-[#506C56] text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save note</span>
          </button>
        </div>
      </form>

      {/* Search & Tag Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedTag === tag
                  ? 'bg-[#2F2A25] text-white'
                  : 'bg-white border border-[#EAE2D6] text-[#6E6357] hover:bg-[#F3EDE4]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="w-4 h-4 text-[#8C8072] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            style={{
              backgroundColor: 'var(--bloom-surface)',
              borderColor: 'var(--bloom-border)',
              color: 'var(--bloom-text)',
            }}
            className="w-full min-h-[44px] pl-11 pr-4 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#C5D8C0]"
          />
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#DFD5C7] p-10 text-center">
          <StickyNote className="w-7 h-7 mx-auto mb-2 text-[#C99B3B]" />
          <p className="font-serif text-xl text-[#2F2A25]">No matching notes</p>
          <p className="text-sm text-[#7B7063] mt-1">Try another tag or add a new note above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredNotes.map((note) => {
            const theme = PASTEL_THEMES[note.color] || PASTEL_THEMES.butter;
            const isEditing = editingId === note.id;

            if (isEditing) {
              return (
                <form
                  key={note.id}
                  onSubmit={saveEdit}
                  className={`rounded-3xl ${theme.bg} border ${theme.border} p-5 shadow-bloom space-y-3`}
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    aria-label="Edit note title"
                    style={{
                      backgroundColor: 'var(--bloom-surface)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full min-h-[42px] px-3.5 rounded-xl border text-sm font-semibold focus:outline-none"
                  />
                  <textarea
                    rows={4}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    aria-label="Edit note content"
                    style={{
                      backgroundColor: 'var(--bloom-surface)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full p-3.5 rounded-xl border text-sm leading-relaxed focus:outline-none"
                  />
                  <input
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    placeholder="Comma-separated tags"
                    aria-label="Edit note tags"
                    style={{
                      backgroundColor: 'var(--bloom-surface)',
                      borderColor: 'var(--bloom-border)',
                      color: 'var(--bloom-text)',
                    }}
                    className="w-full min-h-[40px] px-3.5 rounded-xl border text-xs focus:outline-none"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                      {Object.entries(PASTEL_THEMES).map(([key, t]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setEditColor(key)}
                          className={`w-6 h-6 rounded-full ${t.dot} cursor-pointer ${
                            editColor === key ? 'ring-2 ring-offset-1 ring-[#2F2A25]' : 'opacity-70'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel editing"
                        className="w-9 h-9 rounded-xl bg-white/80 text-[#6E6357] flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="submit"
                        aria-label="Save edited note"
                        className="w-9 h-9 rounded-xl bg-[#5F7F66] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </form>
              );
            }

            return (
              <article
                key={note.id}
                className={`group rounded-3xl ${theme.bg} border ${theme.border} p-5 sm:p-6 shadow-bloom flex flex-col justify-between gap-4`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className="font-serif text-xl font-medium text-[#2F2A25] leading-snug">
                      {note.title}
                    </h2>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(note)}
                        aria-label={`Edit ${note.title}`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#7E7366] hover:text-[#2F2A25] hover:bg-white/75 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNote(note.id)}
                        aria-label={`Delete ${note.title}`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-[#7E7366] hover:text-[#B45E4C] hover:bg-white/75 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#494037] leading-relaxed whitespace-pre-line">
                    {note.content}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5">
                  <div className="flex flex-wrap gap-1.5">
                    {(note.tags || []).map((t) => (
                      <span
                        key={t}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${theme.pill}`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] text-[#7D7265] shrink-0">{note.updatedAt}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
