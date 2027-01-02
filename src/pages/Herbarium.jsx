import { useId, useState } from 'react';
import { Flower2, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { getTodayKey, useBloom } from '../context/BloomContext';

const SPECIMEN_SPECIES = [
  { id: 'blossom', label: 'Cherry Blossom', latin: 'Prunus serrulata', petal: '#F2A3B2', accent: '#C96B82' },
  { id: 'lavender', label: 'Periwinkle Pansy', latin: 'Viola tricolor', petal: '#94A1E6', accent: '#4F5B9E' },
  { id: 'white-sage', label: 'White Sage', latin: 'Salvia apiana', petal: '#DCE8E0', accent: '#5D866B' },
  { id: 'peach-tulip', label: 'Peach Tulip', latin: 'Tulipa gesneriana', petal: '#F2BCA9', accent: '#C97B63' },
  { id: 'daisy', label: 'Meadow Cosmos', latin: 'Cosmos bipinnatus', petal: '#F5C47B', accent: '#B87C22' },
  { id: 'maple', label: 'Autumn Maple', latin: 'Acer palmatum', petal: '#E07D4F', accent: '#9E4726' },
];

const SPECIES_MAP = Object.fromEntries(SPECIMEN_SPECIES.map((s) => [s.id, s]));

function PressedSpecimenIllustration({ type }) {
  const uid = useId().replace(/:/g, '');
  const sp = SPECIES_MAP[type] || SPECIES_MAP.blossom;

  return (
    <svg viewBox="0 0 120 135" className="w-28 h-32 mx-auto" aria-hidden="true">
      <defs>
        <radialGradient id={`hb_${uid}`} cx="50%" cy="85%" r="85%">
          <stop offset="0%" stopColor={sp.accent} />
          <stop offset="55%" stopColor={sp.petal} />
          <stop offset="100%" stopColor="#FFF7FA" />
        </radialGradient>
        <linearGradient id={`hbl_${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#4F6E4A" />
          <stop offset="100%" stopColor="#8AA882" />
        </linearGradient>
      </defs>
      {/* Subtle pressed-flat botanical shadow */}
      <ellipse cx="60" cy="122" rx="22" ry="3.5" fill="rgba(30, 32, 40, 0.08)" />

      {/* Dried slender stem + veined pressed leaves */}
      <path
        d="M 60 120 Q 63 82 59 46"
        stroke="#5E7B59"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M 60 94 C 46 86, 36 74, 34 64 C 45 67, 54 78, 60 94 Z" fill={`url(#hbl_${uid})`} opacity="0.9" />
      <path d="M 59 92 Q 47 78 36 66" stroke="rgba(235,244,230,0.45)" strokeWidth="0.7" fill="none" />
      <path d="M 60 80 C 74 72, 84 60, 86 50 C 75 53, 66 64, 60 80 Z" fill={`url(#hbl_${uid})`} opacity="0.9" />
      <path d="M 61 78 Q 73 64 84 52" stroke="rgba(235,244,230,0.45)" strokeWidth="0.7" fill="none" />

      {/* Translucent archival washi tape holding dried stem down */}
      <g transform="translate(60, 99) rotate(-8)">
        <rect
          x="-22"
          y="-6"
          width="44"
          height="12"
          rx="1.2"
          fill="#EBDDC3"
          opacity="0.76"
          stroke="#D7C4A3"
          strokeWidth="0.7"
        />
      </g>

      {/* Pressed-flat botanical flower head */}
      <g transform="translate(59, 44)">
        {type === 'peach-tulip' ? (
          <g>
            <path d="M -14 4 C -17 -16, -9 -28, -1 -31 C 3 -22, 3 -9, -1 4 Z" fill="#DA8972" />
            <path d="M 14 4 C 17 -16, 9 -28, 1 -31 C -3 -22, -3 -9, 1 4 Z" fill={`url(#hb_${uid})`} />
            <path d="M -9 4 C -10 -18, -4 -30, 0 -33 C 4 -30, 10 -18, 9 4 Q 0 9 -9 4 Z" fill="#FCE2D6" opacity="0.92" />
            <path d="M 0 3 L 0 -27" stroke="rgba(190,110,88,0.28)" strokeWidth="0.7" />
          </g>
        ) : type === 'white-sage' ? (
          <g>
            <line x1="0" y1="8" x2="0" y2="-28" stroke="#5E7B59" strokeWidth="2" strokeLinecap="round" />
            {[
              [-6, 2, 6, 4.2, -22],
              [6, 1, 6, 4.2, 22],
              [0, -3, 5.5, 4.2, 0],
              [-5.5, -8, 5.2, 3.8, -20],
              [5.5, -9, 5.2, 3.8, 20],
              [0, -14, 4.8, 3.8, 0],
              [-4, -19, 4.2, 3.2, -16],
              [4, -20, 4.2, 3.2, 16],
              [0, -25, 3.6, 4, 0],
            ].map(([dx, dy, rx, ry, rot], idx) => (
              <ellipse
                key={idx}
                cx={dx}
                cy={dy}
                rx={rx}
                ry={ry}
                transform={`rotate(${rot} ${dx} ${dy})`}
                fill={idx % 2 === 0 ? '#CFDCD4' : '#EDF4EF'}
                stroke="rgba(94,123,89,0.2)"
                strokeWidth="0.5"
              />
            ))}
          </g>
        ) : type === 'maple' ? (
          <g>
            {[0, 50, -50, 105, -105].map((deg, idx) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path
                  d="M 0 0 C -5 -10, -6 -22, 0 -29 C 6 -22, 5 -10, 0 0 Z"
                  fill={idx % 2 === 0 ? '#DF7649' : '#EC9B56'}
                />
                <line x1="0" y1="-2" x2="0" y2="-24" stroke="rgba(120,46,20,0.3)" strokeWidth="0.7" />
              </g>
            ))}
            <circle cx="0" cy="0" r="2.8" fill="#8C3D1F" />
          </g>
        ) : (
          <g>
            {[0, 72, 144, 216, 288].map((deg, idx) => (
              <path
                key={deg}
                d="M 0 0 C -9 -6, -12 -22, -2.5 -27 L 0 -23 L 2.5 -27 C 12 -22, 9 -6, 0 0 Z"
                fill={`url(#hb_${uid})`}
                opacity={idx % 2 === 0 ? 0.98 : 0.88}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="4.8" fill={sp.accent} opacity="0.88" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="0"
                x2={Math.cos((deg * Math.PI) / 180) * 9.5}
                y2={Math.sin((deg * Math.PI) / 180) * 9.5}
                stroke="rgba(220,178,94,0.8)"
                strokeWidth="0.65"
              />
            ))}
            <circle cx="0" cy="0" r="2.6" fill="#F8DE88" />
          </g>
        )}
      </g>
    </svg>
  );
}

export default function Herbarium() {
  const { data, addHerbariumSpecimen, deleteHerbariumSpecimen } = useBloom();
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [flowerType, setFlowerType] = useState('blossom');
  const [milestoneLabel, setMilestoneLabel] = useState('Pressed keepsake');
  const [date, setDate] = useState(getTodayKey());
  const [note, setNote] = useState('');

  const specimens = data.herbarium || [];

  const handlePress = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHerbariumSpecimen({
      title,
      flowerType,
      color: 'blush',
      date,
      milestoneLabel,
      note,
    });
    setTitle('');
    setNote('');
    setMilestoneLabel('Pressed keepsake');
    setComposerOpen(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#9CA3AF] font-medium">
            Botanical Keepsakes
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#F3F4F6] mt-1">
            Pressed Herbarium
          </h1>
          <p className="text-xs sm:text-sm text-[#9CA3AF] mt-1">
            Quiet moments &amp; milestones preserved automatically as you bloom
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="self-start sm:self-auto min-h-[44px] px-5 rounded-2xl bg-[#5F7F66] hover:bg-[#506C56] text-white text-sm font-medium flex items-center gap-2 shadow-bloom-sm transition-colors cursor-pointer"
        >
          {composerOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{composerOpen ? 'Close' : 'Press a memory'}</span>
        </button>
      </header>

      {composerOpen && (
        <form
          onSubmit={handlePress}
          className="rounded-3xl bg-[#1B1D22] border border-[#2A2D35] p-5 sm:p-6 shadow-bloom space-y-4 text-[#F3F4F6]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What milestone or moment is this from?"
              className="min-h-[46px] px-4 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6] focus:outline-none focus:border-[#6C9BF5]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={flowerType}
                onChange={(e) => setFlowerType(e.target.value)}
                aria-label="Choose pressed flower specimen"
                className="min-h-[46px] px-3 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
              >
                {SPECIMEN_SPECIES.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Specimen date"
                className="min-h-[46px] px-3 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={milestoneLabel}
              onChange={(e) => setMilestoneLabel(e.target.value)}
              placeholder="Tag (e.g., 7-day streak)"
              className="min-h-[44px] px-4 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Short quote or reflection to keep beside it..."
              className="sm:col-span-2 min-h-[44px] px-4 rounded-2xl bg-[#141518] border border-[#2A2D35] text-sm text-[#F3F4F6]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-2xl bg-[#5F7F66] hover:bg-[#506C56] text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Press into album</span>
            </button>
          </div>
        </form>
      )}

      {specimens.length === 0 ? (
        <div className="rounded-3xl bg-[#1B1D22] border border-dashed border-[#2A2D35] p-12 text-center text-[#F3F4F6] space-y-2">
          <Flower2 className="w-7 h-7 mx-auto text-[#E58D9D]" />
          <p className="font-serif text-xl">Your herbarium album is waiting</p>
          <p className="text-xs sm:text-sm text-[#9CA3AF] max-w-md mx-auto">
            Bloom presses a flower specimen automatically whenever you hit a 7-day streak, sprout a
            seedling, finish a book, or complete Sunday Reset—or tap &ldquo;Press a memory&rdquo; anytime.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {specimens.map((sp, index) => {
            const meta = SPECIES_MAP[sp.flowerType] || SPECIES_MAP.blossom;
            const num = String(specimens.length - index).padStart(2, '0');
            return (
              <article
                key={sp.id}
                className="diary-sheet relative rounded-2xl border border-[#DFD2BD] p-5 shadow-bloom flex flex-col justify-between gap-4"
              >
                {/* Archival Inner Hairline Plate */}
                <div className="border border-[#E6DAC6] rounded-xl p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#85796B]">
                        Specimen No. {num}
                      </span>
                      <p className="text-[11px] italic font-serif text-[#6B6258]">{meta.latin}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteHerbariumSpecimen(sp.id)}
                      aria-label={`Remove ${sp.title}`}
                      className="w-7 h-7 rounded-lg text-[#8B7F71] hover:text-[#B45340] hover:bg-black/5 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <PressedSpecimenIllustration type={sp.flowerType} />

                  <div className="space-y-1.5 text-center">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAE0CE] text-[#5C5145] text-[10px] font-semibold uppercase tracking-wider">
                      {sp.milestoneLabel || 'Keepsake'}
                    </span>
                    <h2 className="font-serif text-lg font-medium text-[#1E2028] leading-snug">
                      {sp.title}
                    </h2>
                    {sp.note && (
                      <p className="text-xs text-[#5A5248] leading-relaxed italic">
                        &ldquo;{sp.note}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#7A7065] px-1">
                  <span>{meta.label}</span>
                  <span className="tabular-nums">{sp.date}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
