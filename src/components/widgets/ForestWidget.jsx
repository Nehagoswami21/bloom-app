import { useEffect, useMemo, useRef } from 'react';
import { Flame, Snowflake } from 'lucide-react';
import { getTodayKey, resolveSeason, useBloom } from '../../context/BloomContext';
import { buildDailyActivityMap, getMonthlyTreeProgress } from '../../utils/consistencyStats';

const SEASON_TINTS = {
  spring: { a: '#FAD3E0', b: '#EE95B3', c: '#C46489', glow: 'rgba(244,169,188,0.48)', leaf: '#75B887' },
  monsoon: { a: '#A9DFBE', b: '#5AA87C', c: '#2E6E4A', glow: 'rgba(98,186,132,0.46)', leaf: '#4D9668' },
  autumn: { a: '#FCD59C', b: '#E89552', c: '#B3552B', glow: 'rgba(235,148,76,0.48)', leaf: '#C98A42' },
  winter: { a: '#E8F2FA', b: '#A8CBE0', c: '#658EA8', glow: 'rgba(165,204,230,0.52)', leaf: '#82A6B8' },
};

export default function ForestWidget() {
  const { data, forestStats } = useBloom();
  const today = getTodayKey();
  const canvasRef = useRef(null);

  const activeScene = data.profile?.heroScene || 'meadow';
  const isReef = activeScene === 'coral-reef';
  const seasonKey = resolveSeason(data.profile?.seasonMode);
  const tint = SEASON_TINTS[seasonKey] || SEASON_TINTS.spring;

  const countsByDate = useMemo(() => buildDailyActivityMap(data), [data]);
  const monthly = useMemo(
    () => getMonthlyTreeProgress(data, countsByDate, today),
    [data, countsByDate, today]
  );

  const xpPct = Math.min(
    100,
    Math.round((forestStats.xpIntoLevel / Math.max(1, forestStats.xpPerLevel)) * 100)
  );
  const xpLeft = Math.max(0, forestStats.xpPerLevel - forestStats.xpIntoLevel);
  const growthStage = monthly.stage; // 0 = Seed, 1 = Sprout, 2 = Sapling, 3 = Young Tree, 4 = Full Bloom

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const start = performance.now();

    const drawClaySphere = (x, y, r, hi, mid, lo) => {
      const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.08, x, y, r);
      g.addColorStop(0, hi);
      g.addColorStop(0.55, mid);
      g.addColorStop(1, lo);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBranch = (x1, y1, cx1, cy1, x2, y2, w1, w2) => {
      ctx.beginPath();
      ctx.moveTo(x1 - w1 / 2, y1);
      ctx.quadraticCurveTo(cx1 - (w1 + w2) / 4, cy1, x2 - w2 / 2, y2);
      ctx.lineTo(x2 + w2 / 2, y2);
      ctx.quadraticCurveTo(cx1 + (w1 + w2) / 4, cy1, x1 + w1 / 2, y1);
      ctx.closePath();
      ctx.fill();
    };

    const drawLeafPair = (x, y, scale, sway) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.rotate(sway);
      // Left sculpted cotyledon/young leaf
      const lg = ctx.createLinearGradient(-18, -10, 0, 2);
      lg.addColorStop(0, '#96D89F');
      lg.addColorStop(1, '#4C8B5B');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-9, -12, -22, -10, -24, -2);
      ctx.bezierCurveTo(-18, 4, -8, 4, 0, 0);
      ctx.fill();
      // Right sculpted leaf
      const rg = ctx.createLinearGradient(0, 0, 22, -10);
      rg.addColorStop(0, '#5A9E69');
      rg.addColorStop(1, '#A6E3AE');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(8, -13, 21, -12, 24, -3);
      ctx.bezierCurveTo(18, 4, 8, 4, 0, 0);
      ctx.fill();
      ctx.restore();
    };

    const drawTinyFloret = (fx, fy, fr, rot, leaf) => {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      if (leaf) {
        ctx.fillStyle = tint.leaf;
        ctx.beginPath();
        ctx.ellipse(0, 0, fr * 1.4, fr * 0.65, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }
      for (let p = 0; p < 5; p += 1) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 5);
        ctx.fillStyle = p % 2 === 0 ? 'rgba(255,248,250,0.92)' : tint.a;
        ctx.beginPath();
        ctx.ellipse(0, -fr * 0.6, fr * 0.36, fr * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = tint.c;
      ctx.beginPath();
      ctx.arc(0, 0, fr * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = (now) => {
      const t = (now - start) * 0.001;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = 300;
      const ch = 220;
      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const cx = cw / 2;
      const groundY = 178;
      const bob = Math.sin(t * 1.4) * 3.0;
      const gentleSway = Math.sin(t * 1.2) * 0.035;

      // Soft ambient subsurface glow behind companion (scales gently with monthly stage!)
      const glowR = growthStage === 0 ? 58 : growthStage === 1 ? 68 : 96;
      const glowY = growthStage <= 1 ? 148 : 112;
      const backGlow = ctx.createRadialGradient(cx, glowY, 8, cx, glowY, glowR);
      backGlow.addColorStop(0, isReef ? 'rgba(155, 224, 255, 0.32)' : tint.glow);
      backGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = backGlow;
      ctx.beginPath();
      ctx.arc(cx, glowY, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Contact ambient occlusion shadow on soft pedestal
      const shadow = ctx.createRadialGradient(cx, groundY + 4, 8, cx, groundY + 4, 80);
      shadow.addColorStop(0, 'rgba(12, 16, 28, 0.36)');
      shadow.addColorStop(1, 'rgba(12, 16, 28, 0)');
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 4, 80, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft sculpted earth / reef mound
      const moundGrad = ctx.createLinearGradient(cx, groundY - 18, cx, groundY + 20);
      if (isReef) {
        moundGrad.addColorStop(0, '#5A89AD');
        moundGrad.addColorStop(1, '#264768');
      } else {
        moundGrad.addColorStop(0, '#8AC795');
        moundGrad.addColorStop(1, '#4C8458');
      }
      ctx.fillStyle = moundGrad;
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 2, 74, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isReef) {
        // Pearl Reef Companion also grows cleanly each month (0=closed -> 4=full open glowing pearl!)
        const openScale = [0.18, 0.42, 0.68, 0.88, 1][growthStage] ?? 1;
        ctx.save();
        ctx.translate(cx, groundY - 24 + bob * 0.45);

        // Hinged back shell valve opens progressively with monthly stage
        ctx.save();
        ctx.translate(0, 6);
        ctx.scale(1, 0.48 + openScale * 0.56);
        const valveBack = ctx.createRadialGradient(-18, -36, 8, 0, -24, 62);
        valveBack.addColorStop(0, '#FFF6FB');
        valveBack.addColorStop(0.55, '#DFD2EA');
        valveBack.addColorStop(1, '#98A4C4');
        ctx.fillStyle = valveBack;
        ctx.beginPath();
        ctx.moveTo(-48, 2);
        ctx.bezierCurveTo(-60, -58, 60, -58, 48, 2);
        ctx.quadraticCurveTo(0, 14, -48, 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.4;
        for (let i = -3; i <= 3; i += 1) {
          ctx.beginPath();
          ctx.moveTo(i * 12, 4);
          ctx.quadraticCurveTo(i * 15, -28, i * 10, -44 + Math.abs(i) * 4);
          ctx.stroke();
        }
        ctx.restore();

        // Front cradle dish
        const dish = ctx.createLinearGradient(-46, 0, 46, 20);
        dish.addColorStop(0, '#C7D8EA');
        dish.addColorStop(0.5, '#F2E7F4');
        dish.addColorStop(1, '#94AEC7');
        ctx.fillStyle = dish;
        ctx.beginPath();
        ctx.ellipse(0, 10, 50, 15, 0, 0, Math.PI);
        ctx.quadraticCurveTo(0, 20, -50, 10);
        ctx.fill();

        // Luminous Pearl grows & rises as shell opens across the month
        if (growthStage >= 1) {
          const pr = 9 + openScale * 12;
          const py = 2 - openScale * 15 + Math.sin(t * 2) * 3.5;
          drawClaySphere(0, py, pr, '#FFFFFF', '#FCE8F4', '#B4CBE8');
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.ellipse(-pr * 0.28, py - pr * 0.34, pr * 0.28, pr * 0.16, -0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (growthStage === 0) {
        // STAGE 0: Warm Soil Nest + Resting Botanical Seed waiting for first monthly check-in
        ctx.save();
        ctx.translate(cx, groundY - 6);
        ctx.fillStyle = '#4B3629';
        ctx.beginPath();
        ctx.ellipse(0, 2, 22, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const seedPulse = Math.sin(t * 2.2) * 1.2;
        const sg = ctx.createRadialGradient(-4, -10 + seedPulse, 2, 0, -6 + seedPulse, 15);
        sg.addColorStop(0, '#E8C496');
        sg.addColorStop(0.58, '#A97748');
        sg.addColorStop(1, '#613E23');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(0, -21 + seedPulse);
        ctx.bezierCurveTo(10, -13 + seedPulse, 11, 0, 0, 2);
        ctx.bezierCurveTo(-11, 0, -10, -13 + seedPulse, 0, -21 + seedPulse);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,248,224,0.45)';
        ctx.beginPath();
        ctx.ellipse(-3, -10 + seedPulse, 2.2, 4.8, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (growthStage === 1) {
        // STAGE 1: Early-Month Sprout (cracked seed husk + tender curving stem + baby leaves)
        ctx.save();
        ctx.translate(cx, groundY - 5);
        ctx.fillStyle = '#4F392B';
        ctx.beginPath();
        ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tender arched stem
        ctx.strokeStyle = '#5CA169';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.quadraticCurveTo(Math.sin(t * 1.3) * 4, -22, Math.sin(t * 1.3) * 5, -42);
        ctx.stroke();

        // Sculpted baby leaves + tiny golden dew bud
        const tipX = Math.sin(t * 1.3) * 5;
        drawLeafPair(tipX, -40, 1.05, gentleSway);
        drawClaySphere(tipX, -44, 4.2, '#FFFBE0', tint.a, tint.b);
        ctx.restore();
      } else if (growthStage === 2) {
        // STAGE 2: Sapling (young slender woody stem + forked twigs + fresh leaf clusters & tight buds)
        ctx.save();
        ctx.translate(cx, groundY - 4);
        const bark = ctx.createLinearGradient(-8, 0, 8, 0);
        bark.addColorStop(0, '#4A3125');
        bark.addColorStop(0.5, '#7A5643');
        bark.addColorStop(1, '#4A3125');
        ctx.fillStyle = bark;

        drawBranch(0, 4, -3, -30, 0, -64, 11, 4.5);
        drawBranch(0, -34, -14, -48, -26, -62, 5.5, 2.2);
        drawBranch(1, -38, 16, -52, 28, -64, 5.5, 2.2);

        const sapClusters = [
          [-26, -65, 16, tint.leaf, 0.9],
          [28, -66, 16, tint.leaf, 0.9],
          [0, -72, 19, '#7DC58D', 0.94],
          [-12, -56, 13, '#63AC74', 0.85],
          [14, -56, 13, '#63AC74', 0.85],
        ];
        sapClusters.forEach(([x, y, r, col, op]) => {
          const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, 1, x, y, r);
          g.addColorStop(0, col);
          g.addColorStop(1, col + '00');
          ctx.globalAlpha = op;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x + gentleSway * 16, y, r * 1.1, r * 0.86, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        // Closed buds hinting at upcoming blossoms
        drawClaySphere(-22, -68, 3.6, '#FFFFFF', tint.a, tint.b);
        drawClaySphere(2, -78, 4.0, '#FFFFFF', tint.a, tint.b);
        drawClaySphere(25, -69, 3.6, '#FFFFFF', tint.a, tint.b);
        ctx.restore();
      } else {
        // STAGE 3 (Young Budding Tree) & STAGE 4 (Full Blooming Tree)
        const isFull = growthStage >= 4;
        const treeScale = isFull ? 1 : 0.84;

        ctx.save();
        ctx.translate(cx, groundY - 4);
        ctx.scale(treeScale, treeScale);

        const barkGrad = ctx.createLinearGradient(-22, 0, 22, 0);
        barkGrad.addColorStop(0, '#3C271E');
        barkGrad.addColorStop(0.5, '#6B4B3A');
        barkGrad.addColorStop(1, '#442C21');
        ctx.fillStyle = barkGrad;

        // Curving trunk + root flare
        ctx.beginPath();
        ctx.moveTo(-18, 6);
        ctx.quadraticCurveTo(-8, -14, -7, -42);
        ctx.quadraticCurveTo(-6, -64, -2, -80);
        ctx.lineTo(6, -78);
        ctx.quadraticCurveTo(4, -56, 7, -36);
        ctx.quadraticCurveTo(10, -10, 20, 6);
        ctx.closePath();
        ctx.fill();

        drawBranch(0, -56, -24, -70, -48, -88, 9, 3);
        drawBranch(2, -62, 26, -74, 52, -86, 8.5, 3);
        drawBranch(-1, -72, -16, -92, -26, -110, 7, 2.5);
        drawBranch(2, -72, 18, -94, 28, -108, 7, 2.5);
        if (isFull) {
          drawBranch(-28, -76, -40, -72, -62, -68, 4.5, 2);
          drawBranch(28, -74, 42, -70, 64, -66, 4.5, 2);
        }

        // Canopy puffs (Stage 3 mixes fresh sage leaves + early blooms; Stage 4 bursts into full blossom crown!)
        ctx.save();
        ctx.translate(0, -86 + bob * 0.25);

        const puffs = isFull
          ? [
              [-48, 8, 25, tint.c, 0.82],
              [50, 10, 24, tint.c, 0.82],
              [-26, -10, 28, tint.c, 0.78],
              [28, -8, 28, tint.c, 0.78],
              [0, -18, 30, tint.c, 0.74],
              [-56, 12, 21, tint.b, 0.9],
              [-34, -4, 25, tint.b, 0.92],
              [-14, -22, 26, tint.b, 0.9],
              [14, -20, 26, tint.b, 0.9],
              [38, -2, 24, tint.b, 0.92],
              [58, 12, 20, tint.b, 0.88],
              [-18, 8, 22, tint.b, 0.86],
              [20, 10, 22, tint.b, 0.86],
              [-38, -12, 19, tint.a, 0.82],
              [-16, -28, 21, tint.a, 0.86],
              [10, -28, 20, tint.a, 0.86],
              [34, -10, 19, tint.a, 0.82],
              [0, -12, 23, tint.a, 0.8],
            ]
          : [
              [-42, 6, 22, tint.leaf, 0.84],
              [44, 8, 22, tint.leaf, 0.84],
              [-20, -12, 24, tint.b, 0.84],
              [22, -10, 24, tint.b, 0.84],
              [0, -20, 26, tint.a, 0.84],
              [-30, -2, 20, tint.a, 0.78],
              [30, 0, 20, tint.a, 0.78],
            ];

        puffs.forEach(([x, y, r, col, op]) => {
          const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.08, x, y, r);
          g.addColorStop(0, col);
          g.addColorStop(0.68, col + 'CC');
          g.addColorStop(1, col + '00');
          ctx.globalAlpha = op;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(x, y, r * 1.15, r * 0.86, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        const florets = isFull
          ? [
              [-50, 6, 4.2, 0.2, false], [-32, -16, 4.6, 0.9, false], [-8, -30, 4.4, 1.4, false],
              [18, -24, 4.5, 0.4, false], [42, -8, 4.2, 1.1, false], [52, 8, 3.8, 2.0, false],
              [-24, 10, 4.0, 0.5, true], [4, -4, 4.2, 1.2, false], [26, 12, 4.2, 0.7, true],
              [-42, 16, 3.6, 2.3, true], [12, -14, 4.1, 0.3, false], [-14, -12, 4.0, 1.8, false],
            ]
          : [
              [-22, -12, 4.0, 0.4, false], [4, -22, 4.2, 1.1, false],
              [24, -10, 4.0, 0.8, false], [-36, 4, 3.8, 1.8, true], [38, 6, 3.8, 0.5, true],
            ];
        florets.forEach(([sx, sy, sr, rot, isLeaf]) => {
          drawTinyFloret(sx, sy, sr, rot, isLeaf);
        });

        ctx.restore();

        if (isFull) {
          [
            [-38, 4], [-22, 10], [18, 6], [42, 2], [28, 12], [-12, 2],
          ].forEach(([fx, fy]) => {
            ctx.fillStyle = tint.a;
            ctx.globalAlpha = 0.78;
            ctx.beginPath();
            ctx.ellipse(fx, fy, 3.2, 1.5, fx * 0.04, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }

      // Floating glowing micro-sparkles (fewer on seed, richer as canopy matures)
      const sparkCount = growthStage === 0 ? 2 : growthStage + 2;
      for (let i = 0; i < sparkCount; i += 1) {
        const px = cx + Math.sin(t * 0.9 + i * 1.4) * (42 + (i % 2) * 20);
        const py = 64 + ((i * 22 - t * 14) % 92 + 92) % 92;
        const alpha = 0.32 + 0.42 * Math.sin(t * 2.1 + i) ** 2;
        ctx.fillStyle = isReef
          ? `rgba(210,242,255,${alpha})`
          : `rgba(255,240,210,${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.8 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [isReef, tint, growthStage]);

  return (
    <section
      aria-label="Monthly Forest Growth Companion Widget"
      className="bloom-glass-card rounded-3xl p-5 flex flex-col justify-between gap-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-tight">
              {isReef ? 'Pearl Reef' : 'Forest'}
            </h2>
            <span
              style={{
                backgroundColor: 'var(--bloom-surface-alt)',
                borderColor: 'var(--bloom-border)',
                color: 'var(--bloom-text)',
              }}
              className="px-2 py-0.5 rounded-full border text-[10.5px] font-semibold"
            >
              {monthly.stageLabel} · {monthly.monthName}
            </span>
          </div>
          <p className="text-xs opacity-70 mt-0.5 tabular-nums">
            {monthly.activeDays} of {monthly.dayOfMonth} {monthly.monthName.slice(0, 3)} days consistent ·{' '}
            {monthly.nextHint}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bloom-surface-alt)] border border-[var(--bloom-border)] text-xs font-semibold tabular-nums">
            <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
            {forestStats.bestStreak}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bloom-surface-alt)] border border-[var(--bloom-border)] text-xs font-semibold tabular-nums">
            <Snowflake className="w-3.5 h-3.5 text-[#7DD3FC]" />
            {data.dayOffBank?.passes ?? 0}
          </span>
        </div>
      </div>

      {/* Progressive Monthly Seed -> Sprout -> Sapling -> Young Tree -> Full Bloom Centerpiece */}
      <div className="flex items-center justify-center py-1">
        <canvas
          ref={canvasRef}
          className="w-full max-w-[300px] h-[212px] block"
          aria-label={`${monthly.monthName} growth stage: ${monthly.stageLabel} (${monthly.pct}% monthly bloom)`}
        />
      </div>

      {/* Monthly Growth Bar + Level XP */}
      <div className="space-y-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="opacity-70">{monthly.monthName} growth</span>
            <span className="font-semibold">{monthly.pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bloom-surface-alt)] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.max(4, monthly.pct)}%`,
                background: isReef
                  ? 'linear-gradient(90deg, #6EB8E8, #D7B4F8)'
                  : `linear-gradient(90deg, ${tint.c}, ${tint.b})`,
                boxShadow: `0 0 12px ${isReef ? 'rgba(140,190,255,0.55)' : tint.glow}`,
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] opacity-70 tabular-nums">
          <span>
            Level {forestStats.level} · {xpLeft} XP to next ({xpPct}%)
          </span>
          <span className="font-semibold opacity-100">
            {forestStats.todayXp} earned today
          </span>
        </div>
      </div>
    </section>
  );
}
