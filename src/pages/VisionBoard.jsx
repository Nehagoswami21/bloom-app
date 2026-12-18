import { useRef, useState } from 'react';
import { GripVertical, ImagePlus, Palette, Plus, Sparkles, Trash2, Type, X } from 'lucide-react';
import { useBloom } from '../context/BloomContext';

const ART_PRESETS = [
  { id: 'sunset-sea', label: 'Slow summers by the sea' },
  { id: 'mountain-hike', label: 'Hike the Dolomites' },
  { id: 'sunlit-plant', label: 'Sunlit quiet mornings' },
  { id: 'starry-cabin', label: 'Starry nights in a cabin' },
  { id: 'euro-tram', label: 'Golden afternoons in Lisbon' },
];

const FALLBACK_ROTATIONS = [-2, 1.5, -1, 2, -1.5, 1.5];

function PresetIllustration({ preset }) {
  switch (preset) {
    case 'sunset-sea':
      return (
        <svg viewBox="0 0 320 220" className="w-full aspect-[4/3] block" aria-hidden="true">
          <defs>
            <linearGradient id="vbSeaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D8C2E6" />
              <stop offset="45%" stopColor="#F5B8BD" />
              <stop offset="82%" stopColor="#FBD5B1" />
              <stop offset="100%" stopColor="#FDE7C8" />
            </linearGradient>
            <linearGradient id="vbSeaWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D7BBD1" />
              <stop offset="40%" stopColor="#9AB5CE" />
              <stop offset="100%" stopColor="#6D8CA9" />
            </linearGradient>
          </defs>
          <rect width="320" height="136" fill="url(#vbSeaSky)" />
          <circle cx="160" cy="126" r="32" fill="#F9B08E" opacity="0.95" />
          <circle cx="160" cy="126" r="46" fill="#FCD6B5" opacity="0.32" />
          {/* Soft sunset cloud wisps */}
          <ellipse cx="78" cy="64" rx="44" ry="8" fill="#FBE5DC" opacity="0.55" />
          <ellipse cx="248" cy="52" rx="38" ry="7" fill="#F3D8EC" opacity="0.55" />
          {/* Calm Ocean */}
          <rect y="132" width="320" height="88" fill="url(#vbSeaWater)" />
          {/* Sun reflection */}
          <g fill="#FDE0BC" opacity="0.72">
            <rect x="132" y="140" width="56" height="4" rx="2" />
            <rect x="140" y="150" width="40" height="3.5" rx="1.75" />
            <rect x="148" y="160" width="24" height="3" rx="1.5" />
            <rect x="153" y="170" width="14" height="2.5" rx="1.25" />
          </g>
          {/* Gentle horizon ripples */}
          <path d="M12 184 Q70 179 128 184 T244 184 T312 184" fill="none" stroke="#DCE9F5" strokeWidth="1.8" opacity="0.45" />
        </svg>
      );

    case 'mountain-hike':
      return (
        <svg viewBox="0 0 320 220" className="w-full aspect-[4/3] block" aria-hidden="true">
          <defs>
            <linearGradient id="vbDolomitesSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DDE8F0" />
              <stop offset="65%" stopColor="#F1EFEA" />
              <stop offset="100%" stopColor="#FAF3E4" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#vbDolomitesSky)" />
          {/* Soft sun */}
          <circle cx="246" cy="54" r="24" fill="#F8DE9E" opacity="0.85" />
          <circle cx="246" cy="54" r="36" fill="#FBEBC0" opacity="0.35" />
          {/* Distant hazy blue-grey ridge */}
          <polygon points="0,168 62,102 126,144 198,84 268,138 320,96 320,220 0,220" fill="#B5C5D2" />
          {/* Mid blue-grey peaks */}
          <polygon points="0,192 92,98 164,158 232,76 320,174 320,220 0,220" fill="#8EA2B4" />
          {/* Snow/mist facet highlights */}
          <polygon points="232,76 206,118 228,112 252,126" fill="#EAF0F5" opacity="0.72" />
          <polygon points="92,98 76,126 96,122 110,132" fill="#EAF0F5" opacity="0.6" />
          {/* Foreground slate-blue ridge & alpine meadow */}
          <path d="M0 178 Q105 150 205 172 T320 164 L320 220 L0 220 Z" fill="#6F8596" />
          <path d="M0 192 Q125 176 235 190 T320 184 L320 220 L0 220 Z" fill="#5D7485" />
        </svg>
      );

    case 'sunlit-plant':
      return (
        <svg viewBox="0 0 320 220" className="w-full aspect-[4/3] block" aria-hidden="true">
          {/* Warm cream plaster wall */}
          <rect width="320" height="220" fill="#F6EDE0" />
          {/* Sunlit window frame */}
          <rect x="64" y="24" width="142" height="148" rx="4" fill="#E7F2F7" stroke="#E5D5BF" strokeWidth="6" />
          <line x1="135" y1="24" x2="135" y2="172" stroke="#E5D5BF" strokeWidth="4" />
          <line x1="64" y1="96" x2="206" y2="96" stroke="#E5D5BF" strokeWidth="4" />
          {/* Diagonal warm sunbeam */}
          <polygon points="64,172 206,30 320,126 320,220 34,220" fill="#FCE8BA" opacity="0.48" />
          {/* Wooden floor & soft cast shadow */}
          <rect y="182" width="320" height="38" fill="#E7D4BC" />
          <ellipse cx="192" cy="196" rx="44" ry="8" fill="#C9B297" opacity="0.55" />
          {/* Tall green potted plant */}
          <g transform="translate(184, 152)">
            {/* Stems */}
            <path d="M0 4 Q-6 -42 -18 -72 M0 4 Q4 -52 14 -82 M0 4 Q-2 -28 24 -52 M0 4 Q-18 -24 -28 -44" stroke="#4D7554" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* Lush botanical leaves */}
            <ellipse cx="-22" cy="-76" rx="13" ry="22" transform="rotate(-24 -22 -76)" fill="#628F69" />
            <ellipse cx="16" cy="-86" rx="12" ry="23" transform="rotate(18 16 -86)" fill="#73A17A" />
            <ellipse cx="28" cy="-54" rx="11" ry="19" transform="rotate(42 28 -54)" fill="#58845F" />
            <ellipse cx="-31" cy="-46" rx="11" ry="18" transform="rotate(-44 -31 -46)" fill="#7AA881" />
            <ellipse cx="-2" cy="-56" rx="10" ry="18" transform="rotate(-6 -2 -56)" fill="#84B18B" />
            {/* Terracotta pot */}
            <path d="M-21 0 L21 0 L16 42 L-16 42 Z" fill="#C77B61" />
            <rect x="-24" y="-5" width="48" height="9" rx="3" fill="#D58B71" />
          </g>
        </svg>
      );

    case 'starry-cabin':
      return (
        <svg viewBox="0 0 320 220" className="w-full aspect-[4/3] block" aria-hidden="true">
          <defs>
            <linearGradient id="vbNightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#171C3B" />
              <stop offset="100%" stopColor="#262E5C" />
            </linearGradient>
            <radialGradient id="vbFullMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDF0BD" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FDF0BD" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="220" fill="url(#vbNightSky)" />
          {/* Stars */}
          <g fill="#FBF0C4">
            <circle cx="38" cy="34" r="1.8" />
            <circle cx="84" cy="24" r="1.3" />
            <circle cx="122" cy="52" r="2" />
            <circle cx="168" cy="28" r="1.5" />
            <circle cx="204" cy="48" r="1.2" />
            <circle cx="282" cy="36" r="1.7" />
            <circle cx="52" cy="88" r="1.4" />
            <circle cx="294" cy="96" r="1.5" />
          </g>
          {/* Glowing full moon */}
          <circle cx="242" cy="60" r="40" fill="url(#vbFullMoonGlow)" />
          <circle cx="242" cy="60" r="19" fill="#FAF0C6" />
          <circle cx="236" cy="56" r="3" fill="#EFE0A5" opacity="0.6" />
          <circle cx="248" cy="66" r="2.2" fill="#EFE0A5" opacity="0.55" />
          {/* Midnight hills & pines */}
          <path d="M0 162 Q92 134 190 156 T320 148 L320 220 L0 220 Z" fill="#1E2B3D" />
          <g fill="#162230">
            <polygon points="32,174 48,116 64,174" />
            <polygon points="58,178 72,130 86,178" />
            <polygon points="244,174 260,120 276,174" />
            <polygon points="272,178 286,134 300,178" />
          </g>
          {/* Tiny warm-lit cabin */}
          <g transform="translate(130, 128)">
            <rect x="38" y="-8" width="7" height="16" fill="#5D443B" />
            <rect x="6" y="18" width="48" height="32" rx="2" fill="#4A352E" />
            <polygon points="0,20 30,-4 60,20" fill="#2F211C" />
            {/* Warm glowing window */}
            <rect x="14" y="26" width="14" height="13" rx="2" fill="#FDE08B" />
            <line x1="21" y1="26" x2="21" y2="39" stroke="#5E4337" strokeWidth="1.3" />
            <line x1="14" y1="32.5" x2="28" y2="32.5" stroke="#5E4337" strokeWidth="1.3" />
            <rect x="34" y="27" width="10" height="23" rx="1.5" fill="#6F4F43" />
          </g>
        </svg>
      );

    case 'euro-tram':
    default:
      return (
        <svg viewBox="0 0 320 220" className="w-full aspect-[4/3] block" aria-hidden="true">
          <defs>
            <linearGradient id="vbLisbonSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DCEBF4" />
              <stop offset="100%" stopColor="#FCECD6" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#vbLisbonSky)" />
          {/* Warm pastel European buildings */}
          <rect x="12" y="48" width="78" height="132" fill="#F3D8CE" />
          <polygon points="8,48 51,26 94,48" fill="#D58A74" />
          <rect x="90" y="34" width="84" height="146" fill="#F9E8C8" />
          <polygon points="86,34 132,16 178,34" fill="#CE846E" />
          <rect x="174" y="54" width="74" height="126" fill="#E3EAE1" />
          <polygon points="170,54 211,34 252,54" fill="#D69079" />
          <rect x="248" y="42" width="62" height="138" fill="#F2DDD4" />
          <polygon points="244,42 279,24 314,42" fill="#C97F69" />

          {/* Arched windows & shutters */}
          <g fill="#7C909C" opacity="0.72">
            <rect x="26" y="68" width="16" height="24" rx="8" />
            <rect x="54" y="68" width="16" height="24" rx="8" />
            <rect x="108" y="54" width="18" height="26" rx="9" />
            <rect x="138" y="54" width="18" height="26" rx="9" />
            <rect x="190" y="72" width="16" height="24" rx="8" />
            <rect x="218" y="72" width="16" height="24" rx="8" />
            <rect x="264" y="64" width="16" height="24" rx="8" />
          </g>

          {/* Cobblestone street */}
          <rect y="176" width="320" height="44" fill="#DFD4C5" />
          <line x1="0" y1="194" x2="320" y2="194" stroke="#B7A896" strokeWidth="2" />
          <line x1="0" y1="204" x2="320" y2="204" stroke="#B7A896" strokeWidth="2" />

          {/* Small iconic yellow tram */}
          <g transform="translate(108, 128)">
            <line x1="48" y1="-10" x2="48" y2="0" stroke="#7A6D60" strokeWidth="2" />
            <line x1="36" y1="-10" x2="60" y2="-10" stroke="#7A6D60" strokeWidth="2" />
            <rect x="6" y="2" width="84" height="46" rx="10" fill="#F2C955" stroke="#D1A12F" strokeWidth="2" />
            <rect x="6" y="2" width="84" height="10" rx="5" fill="#FFF7E4" />
            <rect x="14" y="15" width="16" height="14" rx="3" fill="#E6F1F6" />
            <rect x="35" y="15" width="18" height="14" rx="3" fill="#E6F1F6" />
            <rect x="58" y="15" width="18" height="14" rx="3" fill="#E6F1F6" />
            <rect x="6" y="33" width="84" height="5" fill="#D49B2A" />
            <circle cx="24" cy="51" r="5" fill="#4E463F" />
            <circle cx="72" cy="51" r="5" fill="#4E463F" />
          </g>
        </svg>
      );
  }
}

export default function VisionBoard() {
  const { data, addVisionItem, adjustVisionProgress, reorderVisionItems, deleteVisionItem } =
    useBloom();
  const [composerOpen, setComposerOpen] = useState(false);
  const [mode, setMode] = useState('art'); // 'art' | 'text' | 'image'
  const [artPreset, setArtPreset] = useState('sunset-sea');
  const [title, setTitle] = useState('');
  const [progressLabel, setProgressLabel] = useState('');
  const [progressPct, setProgressPct] = useState(35);
  const [imageData, setImageData] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [dragIndex, setDragIndex] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 720;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setImageData(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => setUploadError('Could not load selected image.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (mode === 'text' && !title.trim()) return;
    if (mode === 'image' && !imageData) {
      setUploadError('Please select an image first.');
      return;
    }

    addVisionItem({
      type: mode,
      title:
        title.trim() ||
        (mode === 'art'
          ? ART_PRESETS.find((p) => p.id === artPreset)?.label || 'Dreamscape'
          : 'Captured Moment'),
      artPreset: mode === 'art' ? artPreset : '',
      imageData: mode === 'image' ? imageData : '',
      progressLabel: progressLabel.trim() || 'In progress',
      progressPct,
    });

    setTitle('');
    setProgressLabel('');
    setProgressPct(35);
    setImageData('');
    setComposerOpen(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#9CA3AF] font-medium">
            Vision Board
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#F3F4F6] mt-1">
            The life you&apos;re building
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="self-start sm:self-auto min-h-[44px] px-5 rounded-2xl bg-[#5F7F66] hover:bg-[#506C56] text-white text-sm font-medium flex items-center gap-2 shadow-bloom-sm transition-colors cursor-pointer"
        >
          {composerOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{composerOpen ? 'Close' : 'Add to board'}</span>
        </button>
      </header>

      {/* Collapsible Compact Add Card / Upload Photo Toolbar */}
      {composerOpen && (
        <form
          onSubmit={handleAdd}
          className="rounded-3xl bg-white border border-[#EDE6DB] p-5 shadow-bloom space-y-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('art')}
              className={`min-h-[38px] px-4 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'art'
                  ? 'bg-[#2F2A25] text-[#FAF8F5]'
                  : 'bg-[#F3EFE8] text-[#6E6357] hover:bg-[#EAE3D8]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Illustrated Polaroid</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('text')}
              className={`min-h-[38px] px-4 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'text'
                  ? 'bg-[#2F2A25] text-[#FAF8F5]'
                  : 'bg-[#F3EFE8] text-[#6E6357] hover:bg-[#EAE3D8]'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Minimalist Text</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('image')}
              className={`min-h-[38px] px-4 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'image'
                  ? 'bg-[#2F2A25] text-[#FAF8F5]'
                  : 'bg-[#F3EFE8] text-[#6E6357] hover:bg-[#EAE3D8]'
              }`}
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>
          </div>

          {mode === 'art' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {ART_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setArtPreset(preset.id)}
                  className={`rounded-2xl p-2 border text-left transition-all cursor-pointer ${
                    artPreset === preset.id
                      ? 'border-[#5F7F66] bg-[#EEF3EC] ring-2 ring-[#B8D0B9]'
                      : 'border-[#EAE2D6] bg-[#FAF8F5] hover:bg-[#F3EFE8]'
                  }`}
                >
                  <div className="overflow-hidden rounded-xl">
                    <PresetIllustration preset={preset.id} />
                  </div>
                  <p className="text-[11px] font-semibold text-[#2F2A25] mt-1.5 truncate">
                    {preset.label}
                  </p>
                </button>
              ))}
            </div>
          )}

          {mode === 'image' && (
            <div className="rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D8CFC1] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {imageData ? (
                  <img
                    src={imageData}
                    alt="Preview"
                    className="w-16 h-16 rounded-xl object-cover border border-[#E5DDD0]"
                  />
                ) : (
                  <span className="w-12 h-12 rounded-2xl bg-white border border-[#E5DDD0] flex items-center justify-center text-[#7B7063]">
                    <ImagePlus className="w-5 h-5" />
                  </span>
                )}
                <div>
                  <p className="text-sm font-medium text-[#2F2A25]">
                    {imageData ? 'Photo ready to pin' : 'Upload a photo from your device'}
                  </p>
                  {uploadError && <p className="text-xs text-[#B45340] mt-0.5">{uploadError}</p>}
                </div>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-4 rounded-xl bg-white hover:bg-[#F1ECE4] border border-[#DFD5C7] text-xs font-semibold text-[#2F2A25] cursor-pointer shrink-0"
              >
                {imageData ? 'Change photo' : 'Choose image'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                mode === 'text'
                  ? 'e.g., 2027: calm, strong, free.'
                  : 'Goal title (e.g., Slow summers by the sea)...'
              }
              aria-label="Polaroid goal title"
              className="sm:col-span-5 min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#B6CEB1]"
            />
            <input
              type="text"
              value={progressLabel}
              onChange={(e) => setProgressLabel(e.target.value)}
              placeholder="Progress note (e.g., 1 room to go)..."
              aria-label="Progress subtitle"
              className="sm:col-span-4 min-h-[46px] px-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none focus:ring-2 focus:ring-[#B6CEB1]"
            />
            <div className="sm:col-span-3 flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                value={progressPct}
                onChange={(e) => setProgressPct(Number(e.target.value))}
                aria-label="Initial progress percentage"
                className="w-20 min-h-[46px] px-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] text-sm text-[#2F2A25] focus:outline-none"
              />
              <button
                type="submit"
                className="flex-1 min-h-[46px] px-4 rounded-2xl bg-[#5F7F66] hover:bg-[#506C56] text-white text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Pin</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Airy, Open Polaroid Pinboard Canvas */}
      {data.visionItems.length === 0 ? (
        <div className="rounded-3xl bg-[#1B1D22] border border-dashed border-[#2A2D35] p-12 text-center">
          <Sparkles className="w-7 h-7 mx-auto mb-2 text-[#9AB896]" />
          <p className="font-serif text-xl text-[#F3F4F6]">Your pinboard is waiting</p>
          <p className="text-sm text-[#9CA3AF] mt-1">
            Click &ldquo;+ Add to board&rdquo; above to pin Polaroid goal cards.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8 py-2 px-1">
          {data.visionItems.map((item, idx) => {
            const rot =
              typeof item.rotation === 'number'
                ? item.rotation
                : FALLBACK_ROTATIONS[idx % FALLBACK_ROTATIONS.length];
            const isTextOnly =
              item.type === 'text' ||
              (item.type === 'affirmation' && !item.artPreset && !item.imageData);
            const pct = Math.max(0, Math.min(100, item.progressPct ?? 35));
            const subtitle = item.progressLabel || `${pct}% towards goal`;

            return (
              <article
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== idx) {
                    reorderVisionItems(dragIndex, idx);
                  }
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                style={{ '--card-rot': `${rot}deg` }}
                className="polaroid-card group relative bg-white p-3.5 pb-4 rounded-[4px] border border-[#ECE4D9] shadow-[0_14px_32px_-10px_rgba(20,16,12,0.28)] hover:shadow-[0_20px_40px_-10px_rgba(20,16,12,0.36)] transition-all duration-300 cursor-grab active:cursor-grabbing flex flex-col justify-between"
              >
                {/* Drag handle & Delete control */}
                <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity pointer-events-none">
                  <span className="w-7 h-7 rounded-lg bg-white/90 backdrop-blur-xs text-[#7A6F62] flex items-center justify-center shadow-xs">
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteVisionItem(item.id)}
                    aria-label={`Delete "${item.title}"`}
                    className="pointer-events-auto w-8 h-8 rounded-lg bg-white/95 hover:bg-[#F9ECE8] text-[#7A6F62] hover:text-[#B45E4C] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Top Photo / Landscape / Editorial Card */}
                {isTextOnly ? (
                  <div className="w-full aspect-[4/3] bg-[#FAF6EE] border border-[#EFE6D6] flex items-center justify-center p-6 text-center">
                    <p className="font-serif text-2xl sm:text-[26px] leading-snug text-[#26201A] tracking-tight">
                      {item.title}
                    </p>
                  </div>
                ) : (
                  <div className="w-full aspect-[4/3] overflow-hidden bg-[#F5F1EA]">
                    {item.imageData ? (
                      <img
                        src={item.imageData}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <PresetIllustration preset={item.artPreset || 'sunset-sea'} />
                    )}
                  </div>
                )}

                {/* Polaroid Goal Caption + Subtle Progress Subtitle + Bottom Accent Bar */}
                <div className="pt-3.5 px-1 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-serif font-semibold text-base sm:text-lg text-[#241E18] leading-snug truncate">
                        {isTextOnly ? '2027 Anchor' : item.title}
                      </h2>
                      <p className="text-xs font-medium text-[#7C7166] mt-0.5 truncate">
                        {subtitle}
                      </p>
                    </div>

                    {/* Subtle quick step buttons */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustVisionProgress(item.id, -10)}
                        aria-label={`Decrease progress for ${item.title}`}
                        className="w-6 h-6 rounded-full bg-[#F3EDE3] hover:bg-[#E7DDD0] text-[#4A4036] text-xs font-bold flex items-center justify-center cursor-pointer"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustVisionProgress(item.id, 10)}
                        aria-label={`Increase progress for ${item.title}`}
                        className="w-6 h-6 rounded-full bg-[#F3EDE3] hover:bg-[#E7DDD0] text-[#4A4036] text-xs font-bold flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Thin horizontal orange/accent progress bar along bottom edge */}
                  <div className="h-1.5 w-full rounded-full bg-[#EFE7DB] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#EA7C3E] to-[#F39C52] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
