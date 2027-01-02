import { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { getTodayKey, normalizeThemeKey, ROOM_THEMES, useBloom } from '../../context/BloomContext';

const GOAL_CYCLE = [6, 8, 10, 12];
const MAX_GLASSES = 12;
const ML_PER_GLASS = 250;
const POUR_DURATION_MS = 1200;

function formatMl(glasses) {
  const ml = glasses * ML_PER_GLASS;
  if (ml >= 1000) {
    const l = ml / 1000;
    return `${Number.isInteger(l) ? l : l.toFixed(2).replace(/0$/, '')} L`;
  }
  return `${ml} ml`;
}

export default function WaterTracker() {
  const { data, setWaterCount, updateProfile } = useBloom();
  const today = getTodayKey();
  const count = data.waterByDate[today] ?? 0;
  const goal = data.profile.dailyWaterGoal || 8;
  const themeKey = normalizeThemeKey(data.profile?.roomTheme);
  const isDark = ROOM_THEMES[themeKey]?.isDark ?? true;
  const isDarkRef = useRef(isDark);

  const canvasRef = useRef(null);
  const fillRef = useRef(Math.min(1, count / Math.max(1, goal)));
  const targetFillRef = useRef(Math.min(1, count / Math.max(1, goal)));
  const pourStartRef = useRef(0);
  const pourUntilRef = useRef(0);
  const dropletsRef = useRef([]);
  const pourTimerRef = useRef(null);
  const [pouringUi, setPouringUi] = useState(false);

  useEffect(() => {
    return () => {
      if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    };
  }, []);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    targetFillRef.current = Math.min(1, count / Math.max(1, goal));
  }, [count, goal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const start = performance.now();

    const draw = (now) => {
      const t = (now - start) * 0.001;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = 260;
      const ch = 268;
      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const dark = isDarkRef.current;
      fillRef.current += (targetFillRef.current - fillRef.current) * 0.09;
      const ratio = fillRef.current;
      const isPouring = now < pourUntilRef.current;
      const pourElapsed = isPouring ? (now - pourStartRef.current) / POUR_DURATION_MS : 0;

      // Smooth ease-in-out envelope for jug glide/tilt (0 -> 1 -> 0 over 1.2s)
      let jugAlpha = 0;
      let jugTilt = -0.26;
      if (isPouring) {
        if (pourElapsed < 0.22) {
          const e = pourElapsed / 0.22;
          jugAlpha = e * e * (3 - 2 * e);
          jugTilt = -0.24 - 0.36 * jugAlpha;
        } else if (pourElapsed > 0.78) {
          const e = 1 - (pourElapsed - 0.78) / 0.22;
          jugAlpha = Math.max(0, e * e * (3 - 2 * e));
          jugTilt = -0.24 - 0.36 * jugAlpha;
        } else {
          jugAlpha = 1;
          jugTilt = -0.6;
        }
      }

      // Tapered frosted-glass tumbler silhouette geometry
      const topY = 74;
      const botY = 240;
      const topHalf = 61;
      const botHalf = 46;
      const cx = cw / 2;

      const leftXAt = (y) => cx - (botHalf + ((botY - y) / (botY - topY)) * (topHalf - botHalf));
      const rightXAt = (y) => cx + (botHalf + ((botY - y) / (botY - topY)) * (topHalf - botHalf));

      // 1. Soft Ambient Occlusion Contact Shadow + Subtle Blue Caustic Light Pool
      const shadowGrad = ctx.createRadialGradient(cx, botY + 9, 8, cx, botY + 9, 72);
      shadowGrad.addColorStop(0, dark ? 'rgba(0, 0, 0, 0.50)' : 'rgba(32, 62, 92, 0.20)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, botY + 9, 72, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      if (ratio > 0.04) {
        const caustic = ctx.createRadialGradient(cx + 10, botY + 10, 2, cx + 10, botY + 10, 44);
        caustic.addColorStop(0, `rgba(116, 194, 255, ${(dark ? 0.28 : 0.2) * ratio})`);
        caustic.addColorStop(1, 'rgba(116, 194, 255, 0)');
        ctx.fillStyle = caustic;
        ctx.beginPath();
        ctx.ellipse(cx + 10, botY + 10, 44, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const glassPath = () => {
        ctx.beginPath();
        ctx.moveTo(cx - topHalf, topY);
        ctx.lineTo(cx - botHalf, botY - 8);
        ctx.quadraticCurveTo(cx - botHalf, botY + 4, cx - botHalf + 13, botY + 5);
        ctx.lineTo(cx + botHalf - 13, botY + 5);
        ctx.quadraticCurveTo(cx + botHalf, botY + 4, cx + botHalf, botY - 8);
        ctx.lineTo(cx + topHalf, topY);
        ctx.closePath();
      };

      // Back frosted glass body tint
      glassPath();
      const backGrad = ctx.createLinearGradient(cx - topHalf, topY, cx + topHalf, botY);
      backGrad.addColorStop(0, dark ? 'rgba(205,228,248,0.11)' : 'rgba(255,255,255,0.62)');
      backGrad.addColorStop(0.5, dark ? 'rgba(128,168,205,0.05)' : 'rgba(220,236,248,0.34)');
      backGrad.addColorStop(1, dark ? 'rgba(182,216,245,0.12)' : 'rgba(255,255,255,0.52)');
      ctx.fillStyle = backGrad;
      ctx.fill();

      // 2. Water Fill, Smooth Beveled Ice Cubes & Calm Meniscus Wave (clipped inside tumbler)
      const surfaceY = botY - 6 - ratio * (botY - topY - 22);
      ctx.save();
      glassPath();
      ctx.clip();

      if (ratio > 0.01) {
        const wGrad = ctx.createLinearGradient(0, surfaceY, 0, botY + 6);
        wGrad.addColorStop(0, dark ? 'rgba(126,188,238,0.86)' : 'rgba(122,190,242,0.82)');
        wGrad.addColorStop(0.48, dark ? 'rgba(72,134,196,0.92)' : 'rgba(74,148,214,0.86)');
        wGrad.addColorStop(1, dark ? 'rgba(42,88,142,0.96)' : 'rgba(54,116,178,0.90)');

        ctx.beginPath();
        ctx.moveTo(cx - topHalf - 4, botY + 12);
        const waveAmp = isPouring ? 2.4 : 0.7;
        const waveSpeed = isPouring ? 6.2 : 1.35;
        for (let x = cx - topHalf - 4; x <= cx + topHalf + 4; x += 6) {
          const y = surfaceY + Math.sin(x * 0.065 + t * waveSpeed) * waveAmp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(cx + topHalf + 4, botY + 12);
        ctx.closePath();
        ctx.fillStyle = wGrad;
        ctx.fill();

        // 3 smooth beveled translucent ice cubes bobbing calmly near the surface
        const cubes = [
          { dx: -21, dy: 4, s: 21, rot: -0.22 },
          { dx: 18, dy: 6, s: 19, rot: 0.18 },
          { dx: -2, dy: 11, s: 18, rot: 0.05 },
        ];
        cubes.forEach((c, idx) => {
          const bob = Math.sin(t * (isPouring ? 3.2 : 1.5) + idx * 1.6) * (isPouring ? 2.2 : 1.0);
          ctx.save();
          ctx.translate(cx + c.dx, Math.min(botY - 14, surfaceY + c.dy + bob));
          ctx.rotate(c.rot);
          const cg = ctx.createLinearGradient(-c.s / 2, -c.s / 2, c.s / 2, c.s / 2);
          cg.addColorStop(0, 'rgba(244,251,255,0.62)');
          cg.addColorStop(1, 'rgba(182,220,250,0.22)');
          ctx.fillStyle = cg;
          ctx.strokeStyle = 'rgba(255,255,255,0.62)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(-c.s / 2, -c.s / 2, c.s, c.s, 5.5);
          ctx.fill();
          ctx.stroke();
          // Beveled inner specular edge
          ctx.strokeStyle = 'rgba(255,255,255,0.38)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(-c.s / 2 + 4, -c.s / 2 + 3.5);
          ctx.lineTo(c.s / 2 - 4, -c.s / 2 + 3.5);
          ctx.stroke();
          ctx.restore();
        });

        // Curved glowing refractive meniscus rim
        ctx.strokeStyle = 'rgba(236,248,255,0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          surfaceY + 1,
          Math.max(10, (rightXAt(surfaceY) - leftXAt(surfaceY)) / 2 - 2),
          5.2,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Gentle rising bubbles & ripple droplets ONLY during the 1.2s pour animation (zero idle fizz!)
      if (isPouring && pourElapsed > 0.14 && pourElapsed < 0.88 && Math.random() > 0.42) {
        dropletsRef.current.push({
          x: cx + (Math.random() - 0.5) * 16,
          y: Math.min(botY - 12, surfaceY + 2 + Math.random() * 14),
          vx: (Math.random() - 0.5) * 0.9,
          vy: -(0.7 + Math.random() * 1.4),
          gravity: 0.035,
          r: 1.4 + Math.random() * 1.9,
          life: 1,
        });
      }
      dropletsRef.current = dropletsRef.current.filter((d) => d.life > 0);
      dropletsRef.current.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        d.vy += d.gravity;
        d.life -= 0.028;
        ctx.fillStyle = `rgba(238,248,255,${Math.max(0, d.life * 0.82)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Heavy frosted glass base refraction block
      const baseGrad = ctx.createLinearGradient(0, botY - 9, 0, botY + 6);
      baseGrad.addColorStop(0, 'rgba(255,255,255,0.06)');
      baseGrad.addColorStop(0.5, dark ? 'rgba(218,238,255,0.24)' : 'rgba(255,255,255,0.45)');
      baseGrad.addColorStop(1, dark ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.68)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(cx - botHalf - 2, botY - 7, botHalf * 2 + 4, 15);

      ctx.restore();

      // 3. Single Clean Rim Lemon Slice (upper-right rim, cozy studio detail)
      ctx.save();
      ctx.translate(cx + topHalf - 3, topY - 2);
      ctx.rotate(0.46);
      ctx.fillStyle = '#F3C94B';
      ctx.beginPath();
      ctx.arc(0, 0, 14.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFF5CC';
      ctx.beginPath();
      ctx.arc(0, 0, 11.4, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F8DF7E';
      for (let s = 0; s < 4; s += 1) {
        const a0 = Math.PI + s * (Math.PI / 4) + 0.08;
        const a1 = a0 + Math.PI / 4 - 0.16;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.arc(0, -1, 9.6, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 4. Crisp Double Vertical Glass Wall Reflections & Measurement Ticks
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.90)';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(leftXAt(topY + 12) + 8, topY + 12);
      ctx.lineTo(leftXAt(botY - 16) + 8, botY - 16);
      ctx.stroke();

      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.62)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(leftXAt(topY + 18) + 15, topY + 18);
      ctx.lineTo(leftXAt(botY - 22) + 15, botY - 22);
      ctx.stroke();

      // Right inner measurement ticks (1..goal)
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.34)' : 'rgba(34,70,104,0.32)';
      ctx.lineWidth = 1.4;
      for (let i = 1; i <= goal; i += 1) {
        const y = botY - 6 - (i / goal) * (botY - topY - 22);
        const rx = rightXAt(y) - 4;
        ctx.beginPath();
        ctx.moveTo(rx - 9, y);
        ctx.lineTo(rx, y);
        ctx.stroke();
      }

      // Outer glass edge + bright curved upper rim ellipse
      glassPath();
      ctx.strokeStyle = dark ? 'rgba(220,238,255,0.40)' : 'rgba(116,162,198,0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, topY, topHalf, 6.8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.58)' : 'rgba(255,255,255,0.96)';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // 5. Translucent Pouring Water Stream & Tilted Frosted Glass Jug (ONLY during the 1.2s pour!)
      if (isPouring && jugAlpha > 0.02) {
        const streamAlpha = Math.max(0, Math.min(1, (jugAlpha - 0.15) / 0.85));
        if (streamAlpha > 0.02) {
          const streamGrad = ctx.createLinearGradient(cx, 38, cx, Math.max(90, surfaceY));
          streamGrad.addColorStop(0, `rgba(255,255,255,${0.94 * streamAlpha})`);
          streamGrad.addColorStop(0.55, `rgba(186,226,255,${0.88 * streamAlpha})`);
          streamGrad.addColorStop(1, `rgba(118,188,242,${0.82 * streamAlpha})`);
          ctx.fillStyle = streamGrad;
          ctx.beginPath();
          ctx.roundRect(cx - 2.2, 36, 4.4, Math.max(30, surfaceY - 32), 2.2);
          ctx.fill();
        }

        // Curvy frosted-glass pouring pitcher/jug above rim
        ctx.save();
        ctx.globalAlpha = jugAlpha;
        ctx.translate(cx + 34, 34);
        ctx.rotate(jugTilt);

        const drawJugPath = () => {
          ctx.beginPath();
          ctx.moveTo(-27, -15);
          ctx.lineTo(-16, -12);
          ctx.lineTo(14, -12);
          ctx.bezierCurveTo(18, -7, 20, 0, 21, 7);
          ctx.bezierCurveTo(22, 17, 17, 24, 9, 25);
          ctx.lineTo(-10, 25);
          ctx.bezierCurveTo(-19, 24, -23, 16, -21, 5);
          ctx.bezierCurveTo(-20, -2, -19, -8, -18, -10);
          ctx.closePath();
        };

        // Leveled steel-blue water inside tilted jug
        ctx.save();
        drawJugPath();
        ctx.clip();
        ctx.save();
        ctx.rotate(-jugTilt);
        ctx.fillStyle = 'rgba(98, 162, 214, 0.86)';
        ctx.fillRect(-38, -2, 76, 44);
        ctx.restore();
        ctx.restore();

        // Arched handle
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.88)' : 'rgba(66,108,146,0.68)';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(16, -6);
        ctx.bezierCurveTo(30, -6, 31, 14, 18, 16);
        ctx.stroke();

        // Translucent frosted jug body & outline
        drawJugPath();
        ctx.fillStyle = dark ? 'rgba(226,240,252,0.28)' : 'rgba(255,255,255,0.72)';
        ctx.fill();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.84)' : 'rgba(66,108,146,0.62)';
        ctx.lineWidth = 1.7;
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [goal]);

  const atMax = count >= MAX_GLASSES;
  const metGoal = count >= goal;

  const handlePour = () => {
    if (atMax) return;
    setWaterCount(today, count + 1);
    const now = performance.now();
    pourStartRef.current = now;
    pourUntilRef.current = now + POUR_DURATION_MS;
    setPouringUi(true);
    if (pourTimerRef.current) clearTimeout(pourTimerRef.current);
    pourTimerRef.current = setTimeout(() => {
      pourTimerRef.current = null;
      setPouringUi(false);
    }, POUR_DURATION_MS);
  };

  const handleCycleGoal = () => {
    const idx = GOAL_CYCLE.indexOf(goal);
    const nextGoal = idx >= 0 ? GOAL_CYCLE[(idx + 1) % GOAL_CYCLE.length] : 8;
    updateProfile({ dailyWaterGoal: nextGoal });
  };

  return (
    <section
      aria-label="Drink water tracker"
      className="bloom-glass-card rounded-3xl p-5 flex flex-col justify-between gap-2"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-tight leading-tight">
            Drink water
          </h2>
          <p className="text-xs mt-0.5 tabular-nums">
            <strong>
              {count} of {goal}
            </strong>{' '}
            <span style={{ color: 'var(--bloom-muted)' }}>
              glasses · {formatMl(count)}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleCycleGoal}
          title={`Daily goal: ${goal} glasses (click to cycle 6 / 8 / 10 / 12)`}
          aria-label={`Cycle daily water goal (currently ${goal} glasses)`}
          style={{
            backgroundColor: 'var(--bloom-surface-alt)',
            borderColor: 'var(--bloom-border)',
            color: 'var(--bloom-text)',
          }}
          className="w-8 h-8 rounded-full border flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <ChevronsUpDown className="w-3.5 h-3.5 opacity-80" strokeWidth={2.2} />
        </button>
      </div>

      {/* Photorealistic Calm Canvas Frosted-Glass Tumbler (with gentle jug pour on tap!) */}
      <div className="flex items-center justify-center py-0.5">
        <canvas
          ref={canvasRef}
          className="w-[228px] h-[235px] sm:w-[244px] sm:h-[252px] block"
          aria-label={`${count} of ${goal} glasses of water (${formatMl(count)})`}
        />
      </div>

      {/* Footer Controls */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setWaterCount(today, Math.max(0, count - 1))}
          disabled={count <= 0}
          aria-label="Remove one glass of water"
          style={{
            backgroundColor: 'var(--bloom-surface-alt)',
            borderColor: 'var(--bloom-border)',
            color: 'var(--bloom-text)',
          }}
          className="w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-35 active:scale-95 transition-all shrink-0"
        >
          <Minus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handlePour}
          disabled={atMax}
          style={
            atMax
              ? undefined
              : {
                  backgroundColor: 'var(--bloom-accent)',
                  boxShadow: '0 10px 24px -8px var(--bloom-accent)',
                }
          }
          className={`flex-1 min-h-[44px] rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-98 text-white ${
            atMax
              ? 'bg-[#4E8C62]/85 cursor-default shadow-none opacity-90'
              : pouringUi
              ? 'brightness-90 cursor-pointer'
              : 'hover:brightness-108 cursor-pointer'
          }`}
        >
          {atMax ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.5} />
              <span>Max 12 reached</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              <span>
                {pouringUi
                  ? 'Pouring...'
                  : metGoal
                  ? 'Goal reached · +1'
                  : 'Pour a glass'}
              </span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
