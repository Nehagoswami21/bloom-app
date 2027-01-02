import { useEffect, useRef } from 'react';

const SKY_PALETTES = {
  dawn: {
    sky: ['#4E76AE', '#90B4DF', '#E8BCAE', '#FDE7CE'],
    cloudTop: 'rgba(255, 248, 242, 0.88)',
    cloudBot: 'rgba(238, 198, 186, 0.65)',
    mist: 'rgba(255, 232, 214, 0.34)',
    sunColor: '#FFF7DA',
    sunGlow: 'rgba(255, 214, 150, 0.62)',
    ray: 'rgba(255, 238, 200, 0.16)',
    isNight: false,
    glow: 0.38,
    stars: 0.08,
  },
  day: {
    sky: ['#4B92D0', '#7EBAE8', '#BCDFF6', '#EEF7FC'],
    cloudTop: 'rgba(255, 255, 255, 0.94)',
    cloudBot: 'rgba(206, 226, 244, 0.68)',
    mist: 'rgba(235, 246, 254, 0.32)',
    sunColor: '#FFFDF0',
    sunGlow: 'rgba(255, 244, 188, 0.64)',
    ray: 'rgba(255, 250, 220, 0.18)',
    isNight: false,
    glow: 0.14,
    stars: 0,
  },
  sunset: {
    sky: ['#261C4D', '#6E3B72', '#CE6B68', '#FBC180'],
    cloudTop: 'rgba(255, 212, 178, 0.78)',
    cloudBot: 'rgba(138, 66, 102, 0.56)',
    mist: 'rgba(248, 176, 134, 0.24)',
    sunColor: '#FFE5A8',
    sunGlow: 'rgba(255, 172, 102, 0.68)',
    ray: 'rgba(255, 210, 152, 0.16)',
    isNight: true,
    glow: 0.86,
    stars: 0.36,
  },
  night: {
    sky: ['#060B1E', '#111B45', '#212E64', '#40467C'],
    cloudTop: 'rgba(98, 114, 168, 0.26)',
    cloudBot: 'rgba(30, 38, 76, 0.24)',
    mist: 'rgba(104, 122, 184, 0.18)',
    sunColor: '#FBF4D6',
    sunGlow: 'rgba(222, 232, 255, 0.52)',
    ray: 'rgba(210, 226, 255, 0.08)',
    isNight: true,
    glow: 1,
    stars: 0.96,
  },
};

const MEADOW_SEASON_HILLS = {
  spring: {
    far: ['#8EBBA6', '#699985'],
    mid: ['#7CB680', '#4E8758'],
    fg: ['#528E5C', '#33643D'],
    farNight: ['#243456', '#18243E'],
    midNight: ['#264042', '#172A2D'],
    fgNight: ['#1A2E2E', '#0F1B1D'],
  },
  monsoon: {
    far: ['#6A9F93', '#4B7D72'],
    mid: ['#5A9A6B', '#396E4B'],
    fg: ['#396F49', '#22492F'],
    farNight: ['#1D303F', '#13222E'],
    midNight: ['#1D3C34', '#122823'],
    fgNight: ['#142B22', '#0B1A15'],
  },
  autumn: {
    far: ['#AE9882', '#826E5B'],
    mid: ['#B88D52', '#825B2F'],
    fg: ['#8C6036', '#583A1E'],
    farNight: ['#382B42', '#231C2D'],
    midNight: ['#44302A', '#2A1D1B'],
    fgNight: ['#2E211C', '#1A1311'],
  },
  winter: {
    far: ['#A7BED2', '#7E9BB4'],
    mid: ['#D8E5F2', '#AAC0D4'],
    fg: ['#F1F6FC', '#C7D6E6'],
    farNight: ['#2A3A5A', '#1B2740'],
    midNight: ['#4B5F82', '#2E3D58'],
    fgNight: ['#64789B', '#3D4C6A'],
  },
};

function drawGlowOrb(ctx, x, y, r, inner, outer = 'rgba(0,0,0,0)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

const STARS = Array.from({ length: 88 }, (_, i) => ({
  x: ((i * 73.1 + 17) % 100) / 100,
  y: ((i * 37.9 + 9) % 56) / 100,
  r: 0.55 + (i % 4) * 0.42,
  phase: i * 1.13,
  speed: 0.8 + (i % 5) * 0.35,
}));

const PARTICLES = Array.from({ length: 62 }, (_, i) => ({
  x: ((i * 91.3 + 23) % 100) / 100,
  y: ((i * 53.7 + 7) % 100) / 100,
  z: 0.3 + ((i * 19) % 100) / 100,
  r: 1.0 + ((i * 11) % 10) * 0.34,
  speed: 0.012 + ((i * 17) % 10) * 0.004,
  phase: i * 0.91,
}));

const CLOUDS = [
  { x: 0.44, y: 0.32, s: 0.94, spd: 0.0042 },
  { x: 0.68, y: 0.24, s: 1.12, spd: 0.003 },
  { x: 0.92, y: 0.36, s: 0.84, spd: 0.0048 },
];

/** Exact shared Christmas village garland curve (0px parallax so ornaments NEVER detach!) */
export function getGarlandPoint(t, w, h, pyOffset = 0) {
  const yStart = h * 0.34 + pyOffset;
  const sag = h * 0.13;
  return {
    x: t * w,
    y: yStart + Math.sin(t * Math.PI) * sag,
  };
}

function drawVolumetricCloud(ctx, x, y, scale, topCol, botCol) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft feathered radial-gradient puffs — zero hard cartoon circles!
  const puffs = [
    [-36, 6, 26],
    [-16, -2, 32],
    [8, -7, 36],
    [30, 0, 29],
    [48, 8, 22],
    [4, 9, 30],
  ];

  // Underside cool atmospheric shadow
  puffs.forEach(([px, py, r]) => {
    const g = ctx.createRadialGradient(px, py + 7, r * 0.12, px, py + 6, r * 1.08);
    g.addColorStop(0, botCol);
    g.addColorStop(0.6, botCol.replace(/[\d.]+\)$/, (m) => `${Math.max(0.06, parseFloat(m) * 0.35)})`));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py + 6, r * 1.15, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Sunlit fluffy upper crown
  puffs.forEach(([px, py, r]) => {
    const g = ctx.createRadialGradient(px - r * 0.14, py - r * 0.18, r * 0.08, px, py, r);
    g.addColorStop(0, topCol);
    g.addColorStop(0.65, topCol.replace(/[\d.]+\)$/, (m) => `${Math.max(0.1, parseFloat(m) * 0.45)})`));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, py, r * 1.12, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function drawCirrusStreak(ctx, x, y, len, thickness, color) {
  ctx.save();
  const g = ctx.createLinearGradient(x - len / 2, y, x + len / 2, y);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.35, color);
  g.addColorStop(0.65, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, len / 2, thickness, -0.025, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlidingBird(ctx, x, y, scale, wingPhase, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const flap = Math.sin(wingPhase) * 3.2;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, 2 - flap);
  ctx.quadraticCurveTo(-3.2, -2.5 - flap * 0.4, 0, 0);
  ctx.quadraticCurveTo(3.2, -2.5 - flap * 0.4, 7, 2 - flap);
  ctx.stroke();
  ctx.restore();
}

function drawGodRays(ctx, cx, cy, maxLen, color, time) {
  ctx.save();
  ctx.translate(cx, cy);
  const rayCount = 9;
  for (let i = 0; i < rayCount; i += 1) {
    const a = (i / rayCount) * Math.PI * 2 + Math.sin(time * 0.08 + i * 1.1) * 0.05;
    const spread = 0.14 + (i % 3) * 0.04;
    const len = maxLen * (0.78 + (i % 2) * 0.18);
    const g = ctx.createRadialGradient(0, 0, 14, 0, 0, len);
    g.addColorStop(0, color);
    g.addColorStop(0.55, color.replace(/[\d.]+\)$/, (m) => `${Math.max(0.02, parseFloat(m) * 0.35)})`));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - spread) * len, Math.sin(a - spread) * len);
    ctx.lineTo(Math.cos(a + spread) * len, Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMistBand(ctx, w, y, height, color, drift) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y - height / 2, 0, y + height / 2);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-40, y + height);
  for (let x = -40; x <= w + 40; x += 40) {
    const wave = Math.sin((x + drift) * 0.008) * 7;
    ctx.lineTo(x, y - height / 2 + wave);
  }
  ctx.lineTo(w + 40, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHill(ctx, w, h, baseY, amp, freq, phase, cTop, cBot, rimColor) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-40, h + 30);
  for (let x = -40; x <= w + 40; x += 18) {
    const t = x / w;
    const y =
      baseY +
      Math.sin(t * Math.PI * freq + phase) * amp +
      Math.cos(t * Math.PI * (freq * 1.7) + phase * 1.4) * (amp * 0.28);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w + 40, h + 30);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, baseY - amp, 0, h);
  g.addColorStop(0, cTop);
  g.addColorStop(1, cBot);
  ctx.fillStyle = g;
  ctx.fill();
  if (rimColor) {
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** Sculpted 3D timber chalet/cottage with eaves shadow, glowing snow bounce pool & animated chimney smoke */
function drawCottage(ctx, x, y, scale, glowAlpha, snow = false, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft ground ambient occlusion shadow + warm amber bounced snow spill
  drawGlowOrb(ctx, 2, 14, 38, 'rgba(0,0,0,0.34)');
  if (glowAlpha > 0.05) {
    drawGlowOrb(ctx, -4, 4, 58, `rgba(255, 194, 96, ${0.44 * glowAlpha})`);
    if (snow) {
      ctx.fillStyle = `rgba(255, 210, 128, ${0.22 * glowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(-4, 15, 38, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Front lit timber gable wall
  const frontGrad = ctx.createLinearGradient(-16, -12, 8, 12);
  if (snow) {
    frontGrad.addColorStop(0, '#6B524E');
    frontGrad.addColorStop(1, '#4A393A');
  } else {
    frontGrad.addColorStop(0, '#F7EBDC');
    frontGrad.addColorStop(1, '#E2CEB8');
  }
  ctx.fillStyle = frontGrad;
  ctx.fillRect(-16, -12, 24, 24);

  // Shaded side wall (3D volumetric light separation)
  const sideGrad = ctx.createLinearGradient(8, -12, 20, 12);
  if (snow) {
    sideGrad.addColorStop(0, '#3D2E32');
    sideGrad.addColorStop(1, '#2B2024');
  } else {
    sideGrad.addColorStop(0, '#CDB6A0');
    sideGrad.addColorStop(1, '#B39B85');
  }
  ctx.fillStyle = sideGrad;
  ctx.fillRect(8, -12, 12, 24);

  // Subtle eaves shadow under roof overhang
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(-16, -12, 36, 3.2);

  // Stone chimney + soft hearth glow + multi-puff drifting smoke
  ctx.fillStyle = '#5D4E4B';
  ctx.fillRect(7, -27, 6.5, 13);
  if (glowAlpha > 0.25) {
    drawGlowOrb(ctx, 10.2, -27, 7, `rgba(255,168,84,${0.32 * glowAlpha})`);
  }
  for (let s = 0; s < 4; s += 1) {
    const p = (time * 0.24 + s * 0.25 + x * 0.01) % 1;
    drawGlowOrb(
      ctx,
      10 + Math.sin(p * 4.5 + s) * 4.5 + p * 8,
      -30 - p * 26,
      5.5 + p * 7,
      `rgba(244,248,255,${(1 - p) * 0.24})`
    );
  }

  // Sculpted 3D pitched roof (main + side slope)
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.lineTo(-4, -29);
  ctx.lineTo(13, -10);
  ctx.closePath();
  ctx.fillStyle = snow ? '#70585D' : '#C05A4B';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-4, -29);
  ctx.lineTo(12, -28);
  ctx.lineTo(24, -10);
  ctx.lineTo(13, -10);
  ctx.closePath();
  ctx.fillStyle = snow ? '#4E3B42' : '#964236';
  ctx.fill();

  if (snow) {
    // Plush rounded snow blanket with cool underside tint
    ctx.beginPath();
    ctx.moveTo(-23, -9);
    ctx.quadraticCurveTo(-4, -33, 14, -9);
    ctx.lineTo(10, -9);
    ctx.quadraticCurveTo(-4, -25, -18, -9);
    ctx.closePath();
    ctx.fillStyle = '#F3F7FD';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.lineTo(12, -29);
    ctx.lineTo(24.5, -10);
    ctx.lineTo(14, -10);
    ctx.closePath();
    ctx.fillStyle = '#C9D7EA';
    ctx.fill();
  }

  // Warm mullioned glowing front window + light cone
  const winGlow = 0.72 + 0.28 * glowAlpha;
  ctx.fillStyle = glowAlpha > 0.16 ? `rgba(255,218,120,${winGlow})` : '#FBE4AE';
  ctx.fillRect(-10.5, -5, 11.5, 10.5);
  if (glowAlpha > 0.15) {
    drawGlowOrb(ctx, -4.8, 0, 17, `rgba(255,212,102,${0.6 * glowAlpha})`);
  }
  ctx.strokeStyle = '#4B3A35';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4.75, -5);
  ctx.lineTo(-4.75, 5.5);
  ctx.moveTo(-10.5, 0.25);
  ctx.lineTo(1, 0.25);
  ctx.stroke();

  // Arched wood door + warm porch lantern
  ctx.fillStyle = '#5B3E31';
  ctx.beginPath();
  ctx.roundRect(11, -1, 5.5, 13, [2.5, 2.5, 0, 0]);
  ctx.fill();
  if (glowAlpha > 0.18) {
    drawGlowOrb(ctx, 18.2, 2, 7.5, `rgba(255,212,110,${0.7 * glowAlpha})`);
    ctx.fillStyle = '#FFF7C8';
    ctx.beginPath();
    ctx.arc(18.2, 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Organic layered evergreen pine with bough notches, directional shading, snow pillows & fairy lights */
function drawPineTree(ctx, x, y, h, color, darkSide, snow = false, decorated = false, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(time * 0.85 + x * 0.04) * 0.015;
  ctx.rotate(sway);

  // Subtle cast shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(2, 2, h * 0.28, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#3B2B23';
  ctx.fillRect(-2.8, -8, 5.6, 10);

  for (let tier = 0; tier < 4; tier += 1) {
    const ty = -h * (0.2 + tier * 0.21);
    const th = h * (0.34 - tier * 0.03);
    const tw = h * (0.34 - tier * 0.068);

    // Lit left slope
    ctx.beginPath();
    ctx.moveTo(0, ty - th);
    ctx.lineTo(-tw * 0.65, ty - th * 0.4);
    ctx.lineTo(-tw, ty);
    ctx.quadraticCurveTo(-tw * 0.4, ty + 3, 0, ty + 1);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    // Shaded right slope (3D volume!)
    ctx.beginPath();
    ctx.moveTo(0, ty - th);
    ctx.lineTo(tw * 0.65, ty - th * 0.4);
    ctx.lineTo(tw, ty);
    ctx.quadraticCurveTo(tw * 0.4, ty + 3, 0, ty + 1);
    ctx.closePath();
    ctx.fillStyle = darkSide;
    ctx.fill();

    if (snow) {
      ctx.beginPath();
      ctx.moveTo(0, ty - th);
      ctx.lineTo(-tw * 0.56, ty - th * 0.28);
      ctx.quadraticCurveTo(-tw * 0.25, ty - th * 0.14, 0, ty - th * 0.26);
      ctx.quadraticCurveTo(tw * 0.28, ty - th * 0.14, tw * 0.56, ty - th * 0.28);
      ctx.closePath();
      ctx.fillStyle = 'rgba(242, 248, 255, 0.9)';
      ctx.fill();
    }
  }

  if (decorated) {
    // Sweeping warm fairy-light ribbons wrapping around tree tiers
    ctx.strokeStyle = 'rgba(255, 244, 198, 0.52)';
    ctx.lineWidth = 1.25;
    [
      [-17, -h * 0.26, 0, -h * 0.2, 16, -h * 0.27],
      [-14, -h * 0.46, 0, -h * 0.4, 13, -h * 0.47],
      [-10, -h * 0.66, 0, -h * 0.61, 9, -h * 0.67],
      [-6, -h * 0.84, 0, -h * 0.8, 5, -h * 0.85],
    ].forEach(([x1, y1, cx0, cy0, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx0, cy0, x2, y2);
      ctx.stroke();
    });

    const bulbs = [
      [-14, -h * 0.26, '#FFD782'],
      [-2, -h * 0.22, '#FFF2BA'],
      [11, -h * 0.28, '#FFB3AE'],
      [-10, -h * 0.46, '#A8E6CF'],
      [2, -h * 0.42, '#FFD782'],
      [9, -h * 0.47, '#FF9EC2'],
      [-6, -h * 0.66, '#B9D8FF'],
      [5, -h * 0.66, '#FFE29B'],
      [-1, -h * 0.82, '#FFB3AE'],
    ];
    bulbs.forEach(([bx, by, col], i) => {
      const p = 0.78 + 0.22 * Math.sin(time * 2.2 + i * 0.9);
      drawGlowOrb(ctx, bx, by, 8.5 * p, col + '88');
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Radiant 8-point golden star topper
    const topY = -h * 1.13;
    drawGlowOrb(ctx, 0, topY, 24, 'rgba(255,224,132,0.92)');
    ctx.fillStyle = '#FFFCE0';
    ctx.beginPath();
    ctx.moveTo(0, topY - 10.5);
    ctx.lineTo(2.6, topY - 2.6);
    ctx.lineTo(10.5, topY);
    ctx.lineTo(2.6, topY + 2.6);
    ctx.lineTo(0, topY + 10.5);
    ctx.lineTo(-2.6, topY + 2.6);
    ctx.lineTo(-10.5, topY);
    ctx.lineTo(-2.6, topY - 2.6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Anatomically sculpted, spine-bending Nishikigoi koi with translucent fin rays, barbels & organic watercolor markings */
function drawNishikigoi(ctx, x, y, angle, length, time, phase, variant) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Sample an undulating multi-segment spine (head stays steady, tail gracefully sweeps!)
  const SEGS = 11;
  const spine = [];
  const halfWidths = [0.105, 0.162, 0.175, 0.162, 0.142, 0.118, 0.092, 0.068, 0.048, 0.032, 0.02];
  for (let i = 0; i < SEGS; i += 1) {
    const frac = i / (SEGS - 1); // 0 = snout, 1 = tail peduncle
    const sx = (0.48 - frac * 0.96) * length;
    const amp = Math.pow(frac, 1.45) * length * 0.105;
    const sy = Math.sin(time * 3.8 + phase - frac * 4.2) * amp;
    spine.push({ x: sx, y: sy, hw: halfWidths[i] * length, frac });
  }

  const normalAt = (i) => {
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(SEGS - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const mag = Math.hypot(dx, dy) || 1;
    return { nx: -dy / mag, ny: dx / mag };
  };

  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(spine[0].x + length * 0.03, spine[0].y);
    for (let i = 0; i < SEGS; i += 1) {
      const { nx, ny } = normalAt(i);
      const px = spine[i].x + nx * spine[i].hw;
      const py = spine[i].y + ny * spine[i].hw;
      if (i === 0) ctx.quadraticCurveTo(spine[0].x + length * 0.025, spine[0].y + spine[0].hw * 0.92, px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(spine[SEGS - 1].x, spine[SEGS - 1].y);
    for (let i = SEGS - 1; i >= 0; i -= 1) {
      const { nx, ny } = normalAt(i);
      ctx.lineTo(spine[i].x - nx * spine[i].hw, spine[i].y - ny * spine[i].hw);
    }
    ctx.quadraticCurveTo(spine[0].x + length * 0.025, spine[0].y - spine[0].hw * 0.92, spine[0].x + length * 0.03, spine[0].y);
    ctx.closePath();
  };

  // Soft depth-separated underwater drop shadow
  ctx.save();
  ctx.translate(-3.5, 11);
  traceBody();
  ctx.fillStyle = 'rgba(0, 14, 18, 0.28)';
  ctx.fill();
  ctx.restore();

  const finCol = variant.fin || 'rgba(255,250,242,0.54)';
  const finEdge = 'rgba(255,255,255,0.68)';

  // Flowing pectoral fins with delicate translucent fin rays
  const drawPectoralFin = (side) => {
    const anchor = spine[2];
    const wave = Math.sin(time * 2.8 + phase + side * 0.4) * 0.16;
    ctx.save();
    ctx.translate(anchor.x, anchor.y + side * anchor.hw * 0.72);
    ctx.rotate(side * (0.62 + wave));
    const finGrad = ctx.createRadialGradient(0, side * length * 0.04, 1, -length * 0.04, side * length * 0.14, length * 0.24);
    finGrad.addColorStop(0, variant.baseHi || '#FFFFFF');
    finGrad.addColorStop(0.55, finCol);
    finGrad.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = finGrad;
    ctx.beginPath();
    ctx.moveTo(length * 0.04, 0);
    ctx.bezierCurveTo(length * 0.06, side * length * 0.16, -length * 0.06, side * length * 0.26, -length * 0.18, side * length * 0.21);
    ctx.quadraticCurveTo(-length * 0.16, side * length * 0.08, -length * 0.08, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = finEdge;
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.42;
    for (let r = 0; r < 5; r += 1) {
      const f = r / 4;
      ctx.beginPath();
      ctx.moveTo(length * (0.02 - f * 0.08), 0);
      ctx.quadraticCurveTo(-length * (f * 0.1), side * length * 0.1, -length * (0.01 + f * 0.16), side * length * (0.20 - f * 0.02));
      ctx.stroke();
    }
    ctx.restore();
  };
  drawPectoralFin(-1);
  drawPectoralFin(1);

  // Small translucent pelvic fins
  [-1, 1].forEach((side) => {
    const pAnchor = spine[5];
    ctx.save();
    ctx.translate(pAnchor.x, pAnchor.y + side * pAnchor.hw * 0.65);
    ctx.rotate(side * 0.78);
    ctx.fillStyle = finCol;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(-length * 0.03, side * length * 0.065, length * 0.04, length * 0.085, -side * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Flowing forked veil tail attached seamlessly to undulating peduncle
  const tailBase = spine[SEGS - 1];
  const prevTail = spine[SEGS - 2];
  const tailAngle = Math.atan2(tailBase.y - prevTail.y, tailBase.x - prevTail.x);
  ctx.save();
  ctx.translate(tailBase.x, tailBase.y);
  ctx.rotate(tailAngle - Math.PI);
  const tGrad = ctx.createLinearGradient(0, 0, -length * 0.34, 0);
  tGrad.addColorStop(0, variant.baseHi || '#FFFFFF');
  tGrad.addColorStop(0.42, finCol);
  tGrad.addColorStop(1, 'rgba(255,255,255,0.06)');
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(length * 0.02, -length * 0.018);
  ctx.bezierCurveTo(-length * 0.12, -length * 0.09, -length * 0.24, -length * 0.18, -length * 0.34, -length * 0.17);
  ctx.quadraticCurveTo(-length * 0.17, 0, -length * 0.34, length * 0.17);
  ctx.bezierCurveTo(-length * 0.24, length * 0.18, -length * 0.12, length * 0.09, length * 0.02, length * 0.018);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = finEdge;
  ctx.lineWidth = 0.45;
  ctx.globalAlpha = 0.38;
  [-0.14, -0.08, -0.02, 0.02, 0.08, 0.14].forEach((ty) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-length * 0.16, ty * length * 0.42, -length * 0.31, ty * length);
    ctx.stroke();
  });
  ctx.restore();

  // Main muscular shaded body + rounded cylindrical lighting
  traceBody();
  const bGrad = ctx.createLinearGradient(0, -length * 0.19, 0, length * 0.19);
  bGrad.addColorStop(0, variant.baseLo || variant.base);
  bGrad.addColorStop(0.32, variant.base);
  bGrad.addColorStop(0.52, variant.baseHi || '#FFFFFF');
  bGrad.addColorStop(0.75, variant.base);
  bGrad.addColorStop(1, variant.baseLo || variant.base);
  ctx.fillStyle = bGrad;
  ctx.fill();

  // Organic multi-lobed watercolor Hi/Sumi koi markings clipped to body contour
  ctx.save();
  traceBody();
  ctx.clip();
  variant.spots.forEach(([sx, sy, rx, ry, col], idx) => {
    const frac = Math.max(0, Math.min(1, (0.48 - sx) / 0.96));
    const idxSpine = Math.min(SEGS - 1, Math.round(frac * (SEGS - 1)));
    const dySpine = spine[idxSpine].y;
    const cx0 = sx * length;
    const cy0 = sy * length + dySpine;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(cx0, cy0, rx * length, ry * length, idx % 2 === 0 ? 0.25 : -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx0 + rx * length * 0.46, cy0 + ry * length * 0.22, rx * length * 0.62, ry * length * 0.72, -0.35, 0, Math.PI * 2);
    ctx.ellipse(cx0 - rx * length * 0.38, cy0 - ry * length * 0.28, rx * length * 0.52, ry * length * 0.58, 0.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle pearlescent dorsal scale shimmer
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 0.55;
  for (let s = 2; s < SEGS - 2; s += 1) {
    const pt = spine[s];
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.hw * 0.62, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  }
  ctx.restore();

  // Translucent undulating dorsal fin ribbon riding down spine
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.52)';
  ctx.lineWidth = length * 0.036;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 3; i <= 7; i += 1) {
    const pt = spine[i];
    const ribbonShift = Math.sin(time * 3.8 + phase - pt.frac * 4.8 - 0.6) * length * 0.02;
    if (i === 3) ctx.moveTo(pt.x, pt.y + ribbonShift);
    else ctx.lineTo(pt.x, pt.y + ribbonShift);
  }
  ctx.stroke();
  ctx.restore();

  // Delicate curved Nishikigoi barbels (whiskers) + realistic small side-set eyes
  const head = spine[0];
  ctx.strokeStyle = 'rgba(255,248,236,0.78)';
  ctx.lineWidth = 0.75;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(head.x + length * 0.005, head.y + side * length * 0.055);
    ctx.quadraticCurveTo(
      head.x + length * 0.03,
      head.y + side * length * 0.11,
      head.x - length * 0.02,
      head.y + side * length * 0.135
    );
    ctx.stroke();
    const ex = spine[1].x + length * 0.015;
    const ey = spine[1].y + side * spine[1].hw * 0.86;
    ctx.fillStyle = '#1E1A18';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 1.35, 1.05, side * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.arc(ex + 0.35, ey - side * 0.2, 0.38, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

const KOI_SPECIES = [
  {
    base: '#F7F1E8',
    baseHi: '#FFFFFF',
    baseLo: '#E3D9CB',
    fin: 'rgba(255,250,242,0.62)',
    spots: [
      [0.24, -0.02, 0.14, 0.12, '#DF5336'],
      [-0.08, 0.03, 0.15, 0.1, '#E65E3D'],
    ],
    cx: 0.42, cy: 0.44, rx: 0.28, ry: 0.18, speed: 0.22, len: 48, phase: 0,
  },
  {
    base: '#F6BE4F',
    baseHi: '#FFE490',
    baseLo: '#D9942A',
    fin: 'rgba(255,232,162,0.64)',
    spots: [[0.06, -0.02, 0.16, 0.09, 'rgba(255,248,220,0.48)']],
    cx: 0.56, cy: 0.54, rx: 0.3, ry: 0.16, speed: -0.18, len: 42, phase: 1.7,
  },
  {
    base: '#F6F2ED',
    baseHi: '#FFFFFF',
    baseLo: '#DCD5CD',
    fin: 'rgba(250,246,240,0.58)',
    spots: [
      [0.2, 0.01, 0.11, 0.1, '#D84838'],
      [-0.04, -0.04, 0.11, 0.08, '#232024'],
      [-0.22, 0.03, 0.09, 0.07, '#D84838'],
    ],
    cx: 0.38, cy: 0.58, rx: 0.22, ry: 0.13, speed: 0.25, len: 38, phase: 3.1,
  },
  {
    base: '#EBF0F5',
    baseHi: '#FFFFFF',
    baseLo: '#C5D1DC',
    fin: 'rgba(240,248,255,0.66)',
    spots: [[0.14, 0, 0.14, 0.08, 'rgba(255,255,255,0.62)']],
    cx: 0.66, cy: 0.36, rx: 0.2, ry: 0.14, speed: -0.2, len: 35, phase: 4.5,
  },
  {
    base: '#F5EFE6',
    baseHi: '#FFFFFF',
    baseLo: '#D9CFC2',
    fin: 'rgba(255,245,234,0.58)',
    spots: [
      [0.18, -0.03, 0.1, 0.08, '#E07D48'],
      [0.02, 0.04, 0.08, 0.07, '#2A2524'],
      [-0.18, -0.02, 0.1, 0.07, '#E07D48'],
    ],
    cx: 0.52, cy: 0.32, rx: 0.26, ry: 0.11, speed: 0.16, len: 40, phase: 5.4,
  },
];

function drawToroLantern(ctx, x, y, time, phase) {
  const glow = 0.85 + 0.15 * Math.sin(time * 2.1 + phase);
  const bob = Math.sin(time * 1.2 + phase) * 1.5;
  // Warm rippling water reflection directly beneath lantern
  drawGlowOrb(ctx, x, y + 8, 52 * glow, 'rgba(255,192,94,0.34)');
  ctx.strokeStyle = `rgba(255,222,148,${0.26 * glow})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y + 12 + bob * 0.4, 18 + Math.sin(time * 1.6 + phase) * 3, 5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(x, y + bob);
  // Sculpted wooden raft base with bevel highlight
  ctx.fillStyle = '#3C271D';
  ctx.beginPath();
  ctx.roundRect(-12, 4.5, 24, 5.5, 2.5);
  ctx.fill();
  ctx.fillStyle = '#6B4836';
  ctx.beginPath();
  ctx.roundRect(-10.5, 3, 21, 3.2, 1.5);
  ctx.fill();

  // Warm paper shade with vertical wooden lattice mullions
  const lg = ctx.createRadialGradient(0, -3, 1, 0, -3, 11);
  lg.addColorStop(0, '#FFFDF2');
  lg.addColorStop(0.55, '#FFE0A0');
  lg.addColorStop(1, '#E09A42');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.roundRect(-8, -9.5, 16, 13.5, 1.5);
  ctx.fill();

  ctx.strokeStyle = 'rgba(72, 44, 28, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(-8, -9.5, 16, 13.5);
  ctx.beginPath();
  ctx.moveTo(-2.7, -9.5);
  ctx.lineTo(-2.7, 4);
  ctx.moveTo(2.7, -9.5);
  ctx.lineTo(2.7, 4);
  ctx.stroke();

  // Curved pagoda eaves roof + tiny finial knob
  ctx.fillStyle = '#3D2B22';
  ctx.beginPath();
  ctx.moveTo(-14, -8.5);
  ctx.quadraticCurveTo(-6, -12, 0, -16.5);
  ctx.quadraticCurveTo(6, -12, 14, -8.5);
  ctx.quadraticCurveTo(0, -7, -14, -8.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6B4B3C';
  ctx.beginPath();
  ctx.arc(0, -17.2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSkyLantern(ctx, x, y, scale, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawGlowOrb(ctx, 0, 0, 22, 'rgba(255,204,116,0.48)');
  const lg = ctx.createLinearGradient(0, -9, 0, 9);
  lg.addColorStop(0, '#FFF5C8');
  lg.addColorStop(1, '#F29F4B');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.roundRect(-6, -8, 12, 16, [5, 5, 2, 2]);
  ctx.fill();
  ctx.fillStyle = '#FFFCE6';
  ctx.beginPath();
  ctx.arc(0, 6, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFacetedPeak(ctx, cx, baseY, halfW, height, litCol, shadowCol, snowCap) {
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx, baseY - height);
  ctx.lineTo(cx + halfW * 0.14, baseY);
  ctx.closePath();
  ctx.fillStyle = litCol;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx, baseY - height);
  ctx.lineTo(cx + halfW, baseY);
  ctx.lineTo(cx + halfW * 0.14, baseY);
  ctx.closePath();
  ctx.fillStyle = shadowCol;
  ctx.fill();

  if (snowCap) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY - height);
    ctx.lineTo(cx - halfW * 0.28, baseY - height * 0.62);
    ctx.lineTo(cx - halfW * 0.08, baseY - height * 0.68);
    ctx.lineTo(cx + halfW * 0.04, baseY - height * 0.56);
    ctx.lineTo(cx + halfW * 0.28, baseY - height * 0.62);
    ctx.closePath();
    ctx.fillStyle = snowCap;
    ctx.fill();
  }
}

export default function SpatialSceneCanvas({
  scene = 'meadow',
  skyKey = 'night',
  season = 'spring',
  tiltRef,
  completedCount = 0,
}) {
  const canvasRef = useRef(null);
  const grainRef = useRef(null);

  useEffect(() => {
    const grain = document.createElement('canvas');
    grain.width = 96;
    grain.height = 96;
    const gctx = grain.getContext('2d');
    const img = gctx.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * 32;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 8;
    }
    gctx.putImageData(img, 0, 0);
    grainRef.current = grain;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let smoothX = 0;
    let smoothY = 0;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (now) => {
      const t = (now - startTime) * 0.001;
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      // Ultra-smooth damped hover parallax ONLY for far sky/atmosphere (foreground stays locked at 0px!)
      const target = tiltRef?.current || { x: 0, y: 0 };
      smoothX += (target.x - smoothX) * 0.04;
      smoothY += (target.y - smoothY) * 0.04;

      const pal = SKY_PALETTES[skyKey] || SKY_PALETTES.night;
      const px = (d) => smoothX * d;
      const py = (d) => smoothY * d;

      // ---- 1. CORAL REEF (4 rich ocean sky palettes + undulating god-rays + kelp + 3D jellyfish) ----
      if (scene === 'coral-reef') {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        if (skyKey === 'dawn') {
          g.addColorStop(0, '#5BB4CE');
          g.addColorStop(0.42, '#2B83A6');
          g.addColorStop(1, '#103D5D');
        } else if (skyKey === 'day') {
          g.addColorStop(0, '#5DD3E8');
          g.addColorStop(0.46, '#1E8BB0');
          g.addColorStop(1, '#0C4164');
        } else if (skyKey === 'sunset') {
          g.addColorStop(0, '#445C92');
          g.addColorStop(0.42, '#1E5680');
          g.addColorStop(1, '#0B2444');
        } else {
          g.addColorStop(0, '#0C254A');
          g.addColorStop(0.5, '#0A3B66');
          g.addColorStop(1, '#061830');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Undulating sunlit water surface shimmer at top edge
        ctx.strokeStyle = pal.isNight ? 'rgba(130,224,255,0.16)' : 'rgba(235,252,255,0.34)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 20) {
          const sy = 6 + Math.sin(x * 0.025 + t * 1.6) * 3;
          if (x === 0) ctx.moveTo(x, sy);
          else ctx.lineTo(x, sy);
        }
        ctx.stroke();

        // Diagonal volumetric sunlit ocean caustics
        for (let i = 0; i < 5; i += 1) {
          const rx = w * (0.08 + i * 0.21) + px(4) + Math.sin(t * 0.35 + i * 1.1) * 16;
          const rg = ctx.createLinearGradient(rx, 0, rx + 70, h * 0.92);
          rg.addColorStop(0, pal.isNight ? 'rgba(128,220,255,0.16)' : 'rgba(225,252,255,0.32)');
          rg.addColorStop(1, 'rgba(128,220,255,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(rx - 16, 0);
          ctx.lineTo(rx + 26, 0);
          ctx.lineTo(rx + 115, h * 0.96);
          ctx.lineTo(rx - 10, h * 0.96);
          ctx.closePath();
          ctx.fill();
        }

        // Swaying translucent kelp fronds on far edges
        const drawKelp = (kx, kh, phase) => {
          ctx.save();
          ctx.strokeStyle = pal.isNight ? 'rgba(42,138,142,0.5)' : 'rgba(46,158,136,0.55)';
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(kx, h * 0.86);
          for (let step = 1; step <= 6; step += 1) {
            const frac = step / 6;
            const sw = Math.sin(t * 1.3 + phase + frac * 3.2) * (9 * frac);
            ctx.lineTo(kx + sw, h * 0.86 - kh * frac);
          }
          ctx.stroke();
          ctx.restore();
        };
        drawKelp(w * 0.04, 110, 0);
        drawKelp(w * 0.07, 82, 1.4);
        drawKelp(w * 0.94, 118, 2.5);
        drawKelp(w * 0.97, 88, 3.8);

        // Background reef shelf
        drawHill(
          ctx, w, h, h * 0.77, 15, 2.2, 0.5,
          pal.isNight ? '#154062' : '#1E6F88',
          pal.isNight ? '#0A223A' : '#124660'
        );

        // Mushroom coral ledges (tucked cleanly along outer margins clear of clam shells)
        [
          [0.04, 0.72, 28, '#E89B96', '#BE6E6E'],
          [0.96, 0.73, 30, '#E6A8C5', '#B97898'],
        ].forEach(([fx, fy, fr, hiCol, loCol]) => {
          ctx.save();
          ctx.translate(w * fx, h * fy);
          ctx.fillStyle = pal.isNight ? '#2B4C6A' : '#9B7D6E';
          ctx.fillRect(-4.5, 0, 9, 24);
          const mg = ctx.createRadialGradient(-fr * 0.25, -fr * 0.16, 2, 0, 0, fr);
          mg.addColorStop(0, hiCol);
          mg.addColorStop(1, loCol);
          ctx.fillStyle = mg;
          ctx.globalAlpha = pal.isNight ? 0.8 : 0.96;
          ctx.beginPath();
          ctx.ellipse(0, 0, fr, fr * 0.36, 0, Math.PI, 0);
          ctx.quadraticCurveTo(0, fr * 0.18, -fr, 0);
          ctx.fill();
          ctx.restore();
        });

        // 3D shaded branching staghorn corals with luminous polyp tips
        const drawCoralFan = (cx, cy, hiCol, loCol, sc) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);
          const cg = ctx.createLinearGradient(-20, -48, 20, 0);
          cg.addColorStop(0, hiCol);
          cg.addColorStop(1, loCol);
          ctx.strokeStyle = cg;
          ctx.lineCap = 'round';
          ctx.lineWidth = 7.5;
          ctx.globalAlpha = pal.isNight ? 0.82 : 0.96;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-8, -22, -16, -42);
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(4, -26, 8, -48);
          ctx.moveTo(0, -14);
          ctx.quadraticCurveTo(16, -24, 24, -38);
          ctx.moveTo(-6, -18);
          ctx.quadraticCurveTo(-20, -24, -26, -34);
          ctx.stroke();
          // Tiny luminous coral polyp tips
          ctx.fillStyle = 'rgba(255,244,240,0.85)';
          [[-16, -42], [8, -48], [24, -38], [-26, -34]].forEach(([px0, py0]) => {
            ctx.beginPath();
            ctx.arc(px0, py0, 2.2, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();
        };
        drawCoralFan(w * 0.14, h * 0.82, '#FFB5AD', '#D4716F', 0.92);
        drawCoralFan(w * 0.86, h * 0.8, '#FFC9BE', '#CF807A', 0.96);

        // Bioluminescent pulsing translucent 3D jellyfish
        [
          { x: 0.24, y: 0.44, r: 22, p: 0 },
          { x: 0.4, y: 0.52, r: 15, p: 1.9 },
          { x: 0.71, y: 0.42, r: 20, p: 0.9 },
        ].forEach((jf) => {
          const pulse = Math.sin(t * 1.2 + jf.p);
          const jx = w * jf.x + Math.sin(t * 0.45 + jf.p) * 8;
          const jy = h * jf.y + pulse * 6;
          drawGlowOrb(ctx, jx, jy, jf.r * 2.4, pal.isNight ? 'rgba(130,234,255,0.34)' : 'rgba(210,248,255,0.28)');
          ctx.save();
          ctx.translate(jx, jy);
          ctx.scale(1 - pulse * 0.06, 1 + pulse * 0.08);
          const dome = ctx.createRadialGradient(-4, -5, 2, 0, 0, jf.r);
          dome.addColorStop(0, 'rgba(240,252,255,0.92)');
          dome.addColorStop(0.55, 'rgba(138,220,252,0.48)');
          dome.addColorStop(1, 'rgba(84,174,230,0.12)');
          ctx.fillStyle = dome;
          ctx.beginPath();
          ctx.arc(0, 0, jf.r, Math.PI, 0);
          ctx.quadraticCurveTo(0, jf.r * 0.36, -jf.r, 0);
          ctx.fill();
          // Glowing inner bell organ
          ctx.fillStyle = 'rgba(255,214,242,0.45)';
          ctx.beginPath();
          ctx.ellipse(0, -jf.r * 0.2, jf.r * 0.35, jf.r * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
          // Ribbon tentacles
          ctx.strokeStyle = 'rgba(206,246,255,0.55)';
          ctx.lineWidth = 1.3;
          for (let k = -2; k <= 2; k += 1) {
            ctx.beginPath();
            ctx.moveTo(k * jf.r * 0.27, jf.r * 0.14);
            ctx.quadraticCurveTo(
              k * jf.r * 0.32 + Math.sin(t * 1.9 + k + jf.p) * 4,
              jf.r * 0.85,
              k * jf.r * 0.2,
              jf.r * 1.55
            );
            ctx.stroke();
          }
          ctx.restore();
        });

        // Foreground sandy reef floor + soft organic undulating caustic shimmer bands
        drawHill(
          ctx, w, h, h * 0.82, 10, 2.6, 2.1,
          pal.isNight ? '#1D4668' : '#E9D5B8',
          pal.isNight ? '#0E263E' : '#C9A882',
          'rgba(180,235,255,0.2)'
        );
        for (let c = 0; c < 4; c += 1) {
          ctx.strokeStyle = pal.isNight ? 'rgba(130,224,255,0.1)' : 'rgba(255,255,255,0.24)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 24) {
            const cy0 = h * (0.855 + c * 0.032) + Math.sin(x * 0.025 + t * 1.1 + c * 1.6) * 3.5;
            if (x === 0) ctx.moveTo(x, cy0);
            else ctx.lineTo(x, cy0);
          }
          ctx.stroke();
        }

        // Soft rising bubbles
        PARTICLES.slice(0, 24).forEach((b) => {
          const by = (1 - ((b.y + t * b.speed * 1.3) % 1)) * h;
          const bx = b.x * w + Math.sin(t + b.phase) * 7;
          ctx.fillStyle = `rgba(222,248,255,${0.16 + 0.16 * b.z})`;
          ctx.strokeStyle = `rgba(240,252,255,${0.34 * b.z})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(bx, by, b.r * 1.2 * b.z, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      } else if (scene === 'koi-pond') {
        // ---- 2. SERENE OVERHEAD JAPANESE ZEN KOI POND (4 distinct sky water reflections!) ----
        const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        if (skyKey === 'dawn') {
          g.addColorStop(0, '#5FA89F');
          g.addColorStop(0.55, '#387A7C');
          g.addColorStop(1, '#1E4652');
        } else if (skyKey === 'day') {
          g.addColorStop(0, '#4AB6AC');
          g.addColorStop(0.58, '#267D7C');
          g.addColorStop(1, '#12464D');
        } else if (skyKey === 'sunset') {
          g.addColorStop(0, '#6B6E7D');
          g.addColorStop(0.55, '#384A5E');
          g.addColorStop(1, '#1A2636');
        } else {
          g.addColorStop(0, '#22595E');
          g.addColorStop(0.58, '#123942');
          g.addColorStop(1, '#071F26');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Diagonal sunlit shimmer shafts in Day/Dawn mode on Koi pond
        if (!pal.isNight) {
          for (let i = 0; i < 3; i += 1) {
            const sx = w * (0.2 + i * 0.28) + Math.sin(t * 0.3 + i) * 14;
            const sg = ctx.createLinearGradient(sx, 0, sx + 85, h * 0.88);
            sg.addColorStop(0, 'rgba(255,255,240,0.18)');
            sg.addColorStop(1, 'rgba(255,255,240,0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.moveTo(sx - 18, 0);
            ctx.lineTo(sx + 24, 0);
            ctx.lineTo(sx + 108, h);
            ctx.lineTo(sx + 8, h);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Subtle animated underwater caustic light lines
        ctx.strokeStyle = pal.isNight ? 'rgba(130,224,218,0.09)' : 'rgba(235,255,250,0.18)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 5; i += 1) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 26) {
            const cy = h * (0.18 + i * 0.16) + Math.sin(x * 0.015 + t * 0.65 + i * 1.4) * 15;
            if (x === 0) ctx.moveTo(x, cy);
            else ctx.lineTo(x, cy);
          }
          ctx.stroke();
        }

        // 3D mossy river boulders tucked cleanly in pond corners with wet specular rim
        [
          [0.04, 0.9, 19], [0.09, 0.94, 15], [0.14, 0.91, 11],
          [0.95, 0.12, 17], [0.91, 0.08, 12], [0.89, 0.9, 19], [0.95, 0.93, 15],
        ].forEach(([fx, fy, r], i) => {
          const bx = w * fx;
          const by = h * fy;
          const rg = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, 1, bx, by, r * 1.2);
          rg.addColorStop(0, i % 2 === 0 ? '#78928C' : '#96A99F');
          rg.addColorStop(1, '#263838');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.ellipse(bx, by, r * 1.25, r * 0.85, i * 0.6, 0, Math.PI * 2);
          ctx.fill();
        });

        // Concentric expanding ripples
        for (let i = 0; i < 5; i += 1) {
          const cycle = (t * 0.2 + i * 0.2) % 1;
          const rx = w * (0.2 + i * 0.16);
          const ry = h * (0.34 + (i % 2) * 0.24);
          ctx.strokeStyle = `rgba(226,255,248,${(1 - cycle) * 0.22})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 14 + cycle * 62, 10 + cycle * 40, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 5 gracefully undulating Nishikigoi koi
        KOI_SPECIES.forEach((k) => {
          const a = t * k.speed + k.phase;
          const da = k.speed >= 0 ? 0.02 : -0.02;
          const x = w * (k.cx + Math.cos(a) * k.rx);
          const y = h * (k.cy + Math.sin(a) * k.ry + Math.sin(a * 2) * 0.035);
          const x2 = w * (k.cx + Math.cos(a + da) * k.rx);
          const y2 = h * (k.cy + Math.sin(a + da) * k.ry + Math.sin((a + da) * 2) * 0.035);
          drawNishikigoi(ctx, x, y, Math.atan2(y2 - y, x2 - x), k.len, t, k.phase, k);
        });

        // Warm floating toro paper lanterns casting amber mist
        drawToroLantern(ctx, w * 0.72, h * 0.28, t, 0);
        drawToroLantern(ctx, w * 0.26, h * 0.62, t, 2.2);
        if (w > 640) drawToroLantern(ctx, w * 0.84, h * 0.6, t, 4.1);

        // Realistic notched 5-petal sakura blooms with shaded throats & golden stamens
        const drawSakuraBloom = (bx, by, r, rot) => {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(rot);
          for (let p = 0; p < 5; p += 1) {
            ctx.save();
            ctx.rotate((p * Math.PI * 2) / 5);
            const pg = ctx.createRadialGradient(0, -r * 0.18, r * 0.06, 0, -r * 0.56, r * 0.65);
            pg.addColorStop(0, '#E994B2');
            pg.addColorStop(0.45, '#FCD1DF');
            pg.addColorStop(1, '#FFF6F9');
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-r * 0.42, -r * 0.25, -r * 0.44, -r * 0.88, -r * 0.12, -r * 1.02);
            ctx.lineTo(0, -r * 0.86);
            ctx.lineTo(r * 0.12, -r * 1.02);
            ctx.bezierCurveTo(r * 0.44, -r * 0.88, r * 0.42, -r * 0.25, 0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#C95A82';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(244, 198, 148, 0.9)';
          ctx.lineWidth = 0.6;
          for (let s = 0; s < 8; s += 1) {
            const a = (s * Math.PI * 2) / 8;
            const ex = Math.cos(a) * r * 0.36;
            const ey = Math.sin(a) * r * 0.36;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(ex, ey);
            ctx.stroke();
            ctx.fillStyle = '#F7DA88';
            ctx.beginPath();
            ctx.arc(ex, ey, 0.85, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        };
        const drawCornerBlossom = (bx, by, mirror) => {
          ctx.save();
          ctx.translate(bx, by);
          ctx.scale(mirror, 1);
          ctx.strokeStyle = 'rgba(62,42,38,0.68)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-10, -4);
          ctx.quadraticCurveTo(38, 22, 86, 10);
          ctx.stroke();
          [[18, 8, 9, 0.2], [35, 17, 11, 0.8], [52, 13, 8.5, 1.3], [68, 12, 10, 0.5], [28, 3, 7.5, 2.0]].forEach(([px0, py0, r, rot]) => {
            drawGlowOrb(ctx, px0, py0, r * 1.4, 'rgba(255,212,226,0.28)');
            drawSakuraBloom(px0, py0, r, rot);
          });
          ctx.restore();
        };
        drawCornerBlossom(0, 0, 1);
        drawCornerBlossom(w, 0, -1);

        // Gently drifting sakura petals across the pond water surface
        PARTICLES.slice(0, 10).forEach((p, i) => {
          const px0 = (p.x * w + t * 8 * (i % 2 === 0 ? 1 : -0.6) + w) % w;
          const py0 = h * (0.28 + p.y * 0.54) + Math.sin(t * 0.8 + p.phase) * 6;
          ctx.save();
          ctx.translate(px0, py0);
          ctx.rotate(t * 0.4 + p.phase);
          ctx.fillStyle = 'rgba(255,214,228,0.78)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.2, 2.1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      } else if (scene === 'night-sky') {
        // ---- 3. ALPINE MOUNTAIN LAKE (True Twilight-to-Midnight Starry Sky across ALL 4 toggles!) ----
        const nightSkyStops =
          skyKey === 'dawn'
            ? ['#1A214E', '#3A437A', '#79678F', '#A58298']
            : skyKey === 'day'
            ? ['#152354', '#283F7A', '#435C9B', '#6479B2']
            : skyKey === 'sunset'
            ? ['#16133B', '#3E2763', '#7E4775', '#B06A7E']
            : ['#070B1E', '#131D47', '#253164', '#394378'];
        const g = ctx.createLinearGradient(0, 0, 0, h);
        nightSkyStops.forEach((col, idx) => g.addColorStop(idx / (nightSkyStops.length - 1), col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Twinkling stars stay visible across dusk/dawn/night without sunny noon clouds
        const starMult = skyKey === 'night' ? 0.95 : skyKey === 'day' ? 0.55 : 0.72;
        STARS.forEach((s) => {
          const tw = 0.4 + 0.6 * Math.sin(t * s.speed + s.phase);
          ctx.fillStyle = `rgba(255,250,235,${tw * starMult})`;
          ctx.beginPath();
          ctx.arc(s.x * w + px(2.5), s.y * h + py(2), s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Occasional calm shooting star (night mode)
        if (skyKey === 'night') {
          const cycle = (t * 0.14) % 1;
          if (cycle < 0.14) {
            const p = cycle / 0.14;
            const sx = w * (0.28 + p * 0.34);
            const sy = h * (0.08 + p * 0.18);
            const sg = ctx.createLinearGradient(sx, sy, sx - 52, sy - 26);
            sg.addColorStop(0, `rgba(255,252,235,${(1 - p) * 0.9})`);
            sg.addColorStop(1, 'rgba(255,252,235,0)');
            ctx.strokeStyle = sg;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx - 52, sy - 26);
            ctx.stroke();
          }
        }

        // Multi-layered waving silk aurora ribbons
        if (skyKey === 'night' || skyKey === 'sunset' || skyKey === 'day') {
          const alphaScale = skyKey === 'night' ? 1 : skyKey === 'sunset' ? 0.5 : 0.35;
          ctx.save();
          const ag = ctx.createLinearGradient(0, h * 0.08, w, h * 0.38);
          ag.addColorStop(0, 'rgba(72,226,192,0)');
          ag.addColorStop(0.28, `rgba(72,226,192,${0.26 * alphaScale})`);
          ag.addColorStop(0.62, `rgba(128,162,255,${0.24 * alphaScale})`);
          ag.addColorStop(1, 'rgba(176,120,255,0)');
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.moveTo(0, h * 0.28);
          ctx.quadraticCurveTo(w * 0.32, h * (0.06 + Math.sin(t * 0.28) * 0.04), w * 0.66, h * 0.24);
          ctx.quadraticCurveTo(w * 0.85, h * 0.11, w, h * 0.25);
          ctx.lineTo(w, h * 0.45);
          ctx.quadraticCurveTo(w * 0.52, h * 0.3, 0, h * 0.42);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Soft luminous moon + god-rays
        const mx = w * 0.82 + px(3);
        const my = h * (skyKey === 'sunset' ? 0.34 : 0.23) + py(2);
        drawGodRays(ctx, mx, my, Math.max(w, h) * 0.42, 'rgba(235,242,255,0.12)', t);
        drawGlowOrb(ctx, mx, my, 92, skyKey === 'night' ? 'rgba(244,238,205,0.42)' : 'rgba(235,238,255,0.3)');
        ctx.fillStyle = '#FAF2D2';
        ctx.beginPath();
        ctx.arc(mx, my, 20, 0, Math.PI * 2);
        ctx.fill();

        // Faceted 3D twilight alpine peaks with snow caps
        const litPeak = '#273862';
        const shdPeak = '#152040';
        const capCol = 'rgba(218,232,252,0.52)';
        drawFacetedPeak(ctx, w * 0.18, h * 0.68, w * 0.2, h * 0.25, litPeak, shdPeak, capCol);
        drawFacetedPeak(ctx, w * 0.54, h * 0.68, w * 0.24, h * 0.29, litPeak, shdPeak, capCol);
        drawFacetedPeak(ctx, w * 0.86, h * 0.68, w * 0.2, h * 0.23, litPeak, shdPeak, capCol);
        drawMistBand(ctx, w, h * 0.62, 34, 'rgba(130, 148, 210, 0.22)', t * 8);

        // Mirror lake + shimmering moonlight reflection path
        const lg = ctx.createLinearGradient(0, h * 0.64, 0, h);
        lg.addColorStop(0, '#25396B');
        lg.addColorStop(1, '#0E1734');
        ctx.fillStyle = lg;
        ctx.fillRect(0, h * 0.64, w, h * 0.4);
        for (let i = 0; i < 8; i += 1) {
          const ly = h * (0.67 + i * 0.022);
          const lw = (46 - i * 4.5) + Math.sin(t * 1.8 + i) * 5;
          ctx.fillStyle = `rgba(235,242,255,${0.28 - i * 0.025})`;
          ctx.fillRect(mx - lw / 2, ly, lw, 1.8);
        }

        // Foreground shore + pine trees + glowing campsite tent + crackling campfire!
        drawHill(
          ctx, w, h, h * 0.77, 13, 1.6, 0.3,
          pal.isNight ? '#111E2F' : '#4E7D5C',
          pal.isNight ? '#080F19' : '#2D4F38'
        );
        drawPineTree(ctx, w * 0.08, h * 0.75, 44, pal.isNight ? '#102230' : '#35684B', pal.isNight ? '#08121B' : '#204531', skyKey === 'night', false, t);
        drawPineTree(ctx, w * 0.14, h * 0.76, 36, pal.isNight ? '#122636' : '#3E7556', pal.isNight ? '#091520' : '#254D37', false, false, t);
        drawPineTree(ctx, w * 0.89, h * 0.76, 42, pal.isNight ? '#102230' : '#35684B', pal.isNight ? '#08121B' : '#204531', false, false, t);

        const tx = w * 0.23;
        const ty = h * 0.72;
        drawGlowOrb(ctx, tx, ty + 2, 48, `rgba(255,168,78,${0.44 * pal.glow + 0.12})`);
        ctx.fillStyle = '#E68A3E';
        ctx.beginPath();
        ctx.moveTo(tx - 21, ty + 8);
        ctx.lineTo(tx, ty - 17);
        ctx.lineTo(tx + 21, ty + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#B86222';
        ctx.beginPath();
        ctx.moveTo(tx, ty - 17);
        ctx.lineTo(tx + 21, ty + 8);
        ctx.lineTo(tx + 6, ty + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFE8A8';
        ctx.beginPath();
        ctx.moveTo(tx - 7, ty + 8);
        ctx.lineTo(tx, ty - 8);
        ctx.lineTo(tx + 7, ty + 8);
        ctx.closePath();
        ctx.fill();
        // Tiny warm campfire flicker next to tent
        const flick = 0.8 + 0.2 * Math.sin(t * 7.5);
        drawGlowOrb(ctx, tx + 29, ty + 7, 16 * flick, `rgba(255,156,64,${0.55 * pal.glow})`);
        ctx.fillStyle = '#FFE69C';
        ctx.beginPath();
        ctx.ellipse(tx + 29, ty + 7, 2.2, 3.8 * flick, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (scene === 'winter-village') {
        // ---- 4. CHRISTMAS VILLAGE (Sculpted 3D chalets, lush tree, bokeh garland, calm snowfall) ----
        const g = ctx.createLinearGradient(0, 0, 0, h);
        pal.sky.forEach((col, idx) => g.addColorStop(idx / (pal.sky.length - 1), col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        if (pal.stars > 0.05) {
          STARS.slice(0, 56).forEach((s) => {
            const tw = 0.4 + 0.6 * Math.sin(t * s.speed + s.phase);
            ctx.fillStyle = `rgba(255,250,235,${tw * pal.stars})`;
            ctx.beginPath();
            ctx.arc(s.x * w + px(2.5), s.y * h + py(2), s.r, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        if (!pal.isNight || skyKey === 'sunset') {
          CLOUDS.forEach((c) => {
            const cx = ((c.x + t * c.spd) % 1.24 - 0.12) * w + px(3);
            drawVolumetricCloud(ctx, cx, h * c.y + py(2), c.s * 0.9, pal.cloudTop, pal.cloudBot);
          });
        }

        const mx = w * 0.8 + px(3);
        const my = h * (skyKey === 'sunset' ? 0.34 : 0.22) + py(2);
        drawGodRays(ctx, mx, my, Math.max(w, h) * 0.4, pal.ray, t);
        drawGlowOrb(ctx, mx, my, 98, pal.sunGlow);
        ctx.fillStyle = pal.sunColor;
        ctx.beginPath();
        ctx.arc(mx, my, pal.isNight ? 21 : 25, 0, Math.PI * 2);
        ctx.fill();

        // Faceted snowy alpine peaks + valley mist band
        drawFacetedPeak(
          ctx, w * 0.22, h * 0.72, w * 0.26, h * 0.26,
          pal.isNight ? '#34446B' : '#DCE8F5',
          pal.isNight ? '#1F2B4B' : '#AFC4DA',
          pal.isNight ? 'rgba(235,244,255,0.34)' : 'rgba(255,255,255,0.8)'
        );
        drawFacetedPeak(
          ctx, w * 0.68, h * 0.72, w * 0.28, h * 0.29,
          pal.isNight ? '#34446B' : '#DCE8F5',
          pal.isNight ? '#1F2B4B' : '#AFC4DA',
          pal.isNight ? 'rgba(235,244,255,0.34)' : 'rgba(255,255,255,0.8)'
        );
        drawMistBand(ctx, w, h * 0.66, 36, pal.mist, t * 7);

        // Foreground snowy rolling hills (0px parallax so chalets & garland stay rock solid!)
        drawHill(
          ctx, w, h, h * 0.74, 14, 2.1, 1.5,
          pal.isNight ? '#6E81A8' : '#F4F8FD',
          pal.isNight ? '#425278' : '#D2E0EE',
          'rgba(255,255,255,0.52)'
        );

        // 4 Sculpted 3D glowing timber cottages + prominent snow-dusted Christmas tree
        drawCottage(ctx, w * 0.14, h * 0.72, 0.8, pal.glow + 0.3, true, t);
        drawCottage(ctx, w * 0.33, h * 0.71, 0.94, pal.glow + 0.34, true, t);
        drawCottage(ctx, w * 0.54, h * 0.72, 0.88, pal.glow + 0.3, true, t);
        drawCottage(ctx, w * 0.89, h * 0.73, 0.76, pal.glow + 0.3, true, t);
        drawPineTree(
          ctx, w * 0.72, h * 0.745, 78,
          pal.isNight ? '#214747' : '#2C695A',
          pal.isNight ? '#12292C' : '#1A443B',
          true, true, t
        );
        drawPineTree(
          ctx, w * 0.04, h * 0.745, 46,
          pal.isNight ? '#1E3C42' : '#35665B',
          pal.isNight ? '#112228' : '#21433D',
          true, false, t
        );

        // Soft front snow drift
        drawHill(
          ctx, w, h, h * 0.85, 8, 2.0, 0.5,
          pal.isNight ? '#8C9DC2' : '#FFFFFF',
          pal.isNight ? '#596A92' : '#DEE8F4'
        );

        // Catenary fairy-light garland cord + warm bokeh halos (0px parallax: DEAD-ON with ornaments!)
        ctx.save();
        ctx.strokeStyle = pal.isNight ? 'rgba(255,244,214,0.5)' : 'rgba(62,56,74,0.34)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 32; i += 1) {
          const p = getGarlandPoint(i / 32, w, h, 0);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        for (let k = 0; k < 18; k += 1) {
          const tk = 0.04 + (k / 17) * 0.92;
          const pt = getGarlandPoint(tk, w, h, 0);
          const tw = 0.72 + 0.28 * Math.sin(t * 2.1 + k * 0.9);
          drawGlowOrb(ctx, pt.x, pt.y, 11 * tw, `rgba(255,228,165,${0.36 * tw})`);
          ctx.fillStyle = `rgba(255,250,224,${0.86 * tw})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Dreamy soft-focus multi-depth bokeh snowfall
        PARTICLES.forEach((p) => {
          const sy = ((p.y + t * p.speed * 0.42 * (0.75 + p.z)) % 1) * h;
          const sx = (p.x * w + Math.sin(t * 0.5 + p.phase) * 12 + w) % w;
          const rr = (1.6 + p.r * 1.4) * (0.65 + p.z * 0.8);
          drawGlowOrb(ctx, sx, sy, rr, `rgba(255,255,255,${0.18 + 0.42 * p.z})`);
        });
      } else {
        // ---- 5. SEASON-WIRED MEADOW (layered alpine ridge, soft feathered sky, grounded cottage & pine groves) ----
        const g = ctx.createLinearGradient(0, 0, 0, h);
        pal.sky.forEach((col, idx) => g.addColorStop(idx / (pal.sky.length - 1), col));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        if (pal.stars > 0.05) {
          STARS.slice(0, 62).forEach((s) => {
            const tw = 0.35 + 0.65 * Math.sin(t * s.speed + s.phase);
            ctx.fillStyle = `rgba(255,250,235,${tw * pal.stars})`;
            ctx.beginPath();
            ctx.arc(s.x * w + px(2.2), s.y * h + py(1.6), s.r, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Delicate high-altitude wispy cirrus streaks (dawn/day/sunset)
        if (skyKey !== 'night') {
          const cirrusCol =
            skyKey === 'sunset'
              ? 'rgba(255, 206, 174, 0.28)'
              : skyKey === 'dawn'
              ? 'rgba(255, 240, 224, 0.34)'
              : 'rgba(255, 255, 255, 0.32)';
          drawCirrusStreak(ctx, ((0.52 + t * 0.0018) % 1.25 - 0.1) * w + px(2), h * 0.14 + py(1), w * 0.22, 4.5, cirrusCol);
          drawCirrusStreak(ctx, ((0.84 + t * 0.0012) % 1.25 - 0.1) * w + px(2), h * 0.21 + py(1), w * 0.16, 3.8, cirrusCol);
          drawCirrusStreak(ctx, ((0.36 + t * 0.0015) % 1.25 - 0.1) * w + px(1.5), h * 0.31 + py(1), w * 0.18, 3.2, cirrusCol);
        }

        // Sun / Moon positioned in open center-right sky (clear of greeting, badges & cottage walls!)
        const orbX = w * 0.64 + px(2.5);
        const orbY = h * (skyKey === 'sunset' ? 0.34 : 0.24) + py(1.8);

        if (skyKey !== 'night') {
          // Soft atmospheric crepuscular sunbeams ONLY on Dawn/Day/Sunset (never pinwheel spokes on the moon!)
          drawGodRays(ctx, orbX, orbY, Math.max(w, h) * 0.48, pal.ray, t);
        } else {
          // Serene soft radial lunar halo on Night sky
          drawGlowOrb(ctx, orbX, orbY, 138, 'rgba(196, 214, 255, 0.18)');
          drawGlowOrb(ctx, orbX, orbY, 68, 'rgba(232, 240, 255, 0.28)');
        }
        drawGlowOrb(ctx, orbX, orbY, pal.isNight ? 88 : 112, pal.sunGlow);

        const orbGrad = ctx.createRadialGradient(orbX - 4, orbY - 4, 2, orbX, orbY, pal.isNight ? 20 : 25);
        orbGrad.addColorStop(0, '#FFFFFF');
        orbGrad.addColorStop(0.55, pal.sunColor);
        orbGrad.addColorStop(1, pal.isNight ? '#DCE4F8' : pal.sunGlow);
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(orbX, orbY, pal.isNight ? 20 : 24, 0, Math.PI * 2);
        ctx.fill();

        // Subtle soft feathered clouds placed in open lanes CLEAR of the sun disc & top-left greeting!
        if (skyKey !== 'night') {
          const leftCloudX = w * 0.44 + Math.sin(t * 0.08) * 14 + px(2.5);
          const rightCloudX = w * 0.89 + Math.sin(t * 0.06 + 1.4) * 12 + px(3);
          drawVolumetricCloud(ctx, leftCloudX, h * 0.39 + py(1.5), 0.72, pal.cloudTop, pal.cloudBot);
          drawVolumetricCloud(ctx, rightCloudX, h * 0.35 + py(1.5), 0.82, pal.cloudTop, pal.cloudBot);
        } else {
          // Faint twilight horizon cloud wisp far right
          drawVolumetricCloud(ctx, w * 0.87 + Math.sin(t * 0.05) * 10, h * 0.36, 0.78, pal.cloudTop, pal.cloudBot);
        }

        // Gliding birds in Dawn / Day / Sunset
        if (skyKey !== 'night') {
          const birdCol = skyKey === 'sunset' ? 'rgba(64, 34, 62, 0.56)' : 'rgba(34, 62, 92, 0.42)';
          [
            { bx: 0.46, by: 0.23, s: 0.85, ph: 0.2 },
            { bx: 0.50, by: 0.26, s: 0.68, ph: 1.5 },
            { bx: 0.54, by: 0.22, s: 0.58, ph: 2.8 },
            { bx: 0.74, by: 0.29, s: 0.62, ph: 0.9 },
          ].forEach((b, idx) => {
            const x = ((b.bx + t * (0.008 + idx * 0.0012)) % 1.12 - 0.06) * w + px(2.2);
            const y = h * b.by + Math.sin(t * 0.7 + b.ph) * 4 + py(1.5);
            drawGlidingBird(ctx, x, y, b.s, t * 2.6 + b.ph, birdCol);
          });
        }

        // Warm golden floating sky lanterns rising cleanly in open sky lanes (clear of sun at 0.64 & clouds!)
        if (pal.isNight) {
          const lanternLanes = [0.22, 0.30, 0.38, 0.51, 0.74, 0.81];
          lanternLanes.forEach((laneX, i) => {
            const progress = (t * 0.024 + i * 0.17) % 1;
            const lx = w * laneX + Math.sin(t * 0.55 + i * 1.4) * 8;
            const ly = h * (0.52 - progress * 0.40);
            const alpha = Math.sin(progress * Math.PI) * 0.92;
            drawSkyLantern(ctx, lx, ly, 0.54 + (i % 3) * 0.14, alpha);
          });
        }

        const hs = MEADOW_SEASON_HILLS[season] || MEADOW_SEASON_HILLS.spring;
        const farCol = pal.isNight ? hs.farNight : hs.far;
        const midCol = pal.isNight ? hs.midNight : hs.mid;
        const fgCol = pal.isNight ? hs.fgNight : hs.fg;

        // Back hazy distant ridge (aerial perspective — creates natural mountain horizon behind lake!)
        drawHill(
          ctx, w, h, h * 0.50, 22, 3.1, 0.55,
          pal.isNight ? 'rgba(54, 68, 108, 0.65)' : season === 'winter' ? '#B9CFE3' : '#9EC3BE',
          pal.isNight ? 'rgba(32, 42, 72, 0.85)' : season === 'winter' ? '#91AEC9' : '#7CA6A2'
        );

        // Second layered undulating ridge with subtle sunlit rim
        drawHill(
          ctx, w, h, h * 0.535, 16, 2.5, 2.0,
          farCol[0], farCol[1],
          pal.isNight ? 'rgba(186,204,255,0.16)' : season === 'winter' ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,244,0.22)'
        );

        // Soft shoreline mist dissolving mountain feet gently into the water
        drawMistBand(ctx, w, h * 0.54, 24, pal.mist, t * 6);

        // Calm natural lake basin spanning smoothly behind midground banks
        const lakeTop = h * 0.535;
        const lakeBot = h * 0.72;
        const lakeGrad = ctx.createLinearGradient(0, lakeTop, 0, lakeBot);
        if (pal.isNight) {
          lakeGrad.addColorStop(0, skyKey === 'sunset' ? '#705182' : '#2D3E6E');
          lakeGrad.addColorStop(0.55, skyKey === 'sunset' ? '#4C3B69' : '#1E2C54');
          lakeGrad.addColorStop(1, '#182242');
        } else if (skyKey === 'dawn') {
          lakeGrad.addColorStop(0, '#E8CECB');
          lakeGrad.addColorStop(0.5, '#AFC9DF');
          lakeGrad.addColorStop(1, '#7AA8C9');
        } else {
          lakeGrad.addColorStop(0, '#CFE6F5');
          lakeGrad.addColorStop(0.48, '#A1CCE8');
          lakeGrad.addColorStop(1, '#74AED1');
        }
        ctx.fillStyle = lakeGrad;
        ctx.fillRect(0, lakeTop, w, lakeBot - lakeTop);

        // Soft inverted distant ridge reflection along back shoreline
        ctx.save();
        ctx.globalAlpha = pal.isNight ? 0.16 : 0.18;
        ctx.fillStyle = farCol[1];
        ctx.beginPath();
        ctx.moveTo(0, lakeTop);
        for (let x = 0; x <= w; x += 24) {
          const rf = Math.sin((x / w) * Math.PI * 2.5 + 2.0) * 9 + Math.cos((x / w) * Math.PI * 4.2 + 2.8) * 3;
          ctx.lineTo(x, lakeTop + 13 + rf * 0.55);
        }
        ctx.lineTo(w, lakeTop);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Delicate elliptical shimmering sun/moon reflection strictly beneath orbX (0.64 — well clear of cottage at 0.85!)
        for (let i = 0; i < 8; i += 1) {
          const ly = lakeTop + 6 + i * ((lakeBot - lakeTop) * 0.088);
          const waveX = Math.sin(t * 1.4 + i * 1.1) * 4;
          const lw = (18 + i * 6.5) + Math.sin(t * 1.9 + i) * 4;
          ctx.fillStyle = pal.isNight
            ? `rgba(255,244,212,${0.30 - i * 0.026})`
            : skyKey === 'sunset'
            ? `rgba(255,216,158,${0.42 - i * 0.036})`
            : `rgba(255,255,245,${0.46 - i * 0.04})`;
          ctx.beginPath();
          ctx.ellipse(orbX + waveX, ly, lw * 0.55, 1.35, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Curved billowing sailboat gliding peacefully in open center-left lake lane (clear of flowers & cottage!)
        const boatX = w * (0.35 + ((t * 0.0045) % 0.14));
        const boatY = lakeTop + (lakeBot - lakeTop) * 0.25 + Math.sin(t * 1.35) * 1.1;
        // Soft water wake + reflection under hull
        ctx.strokeStyle = pal.isNight ? 'rgba(210,225,255,0.22)' : 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(boatX - 24, boatY + 4.5);
        ctx.lineTo(boatX - 8, boatY + 4.5);
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(boatX + 1, boatY + 8, 9, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Mast
        ctx.strokeStyle = '#5B4336';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(boatX, boatY + 1);
        ctx.lineTo(boatX, boatY - 19);
        ctx.stroke();
        // Main billowing sail
        ctx.fillStyle = pal.isNight ? '#DCE4F4' : '#FFFDF8';
        ctx.beginPath();
        ctx.moveTo(boatX + 0.5, boatY - 18);
        ctx.quadraticCurveTo(boatX + 12, boatY - 9, boatX + 10.5, boatY - 1);
        ctx.lineTo(boatX + 0.5, boatY - 1);
        ctx.closePath();
        ctx.fill();
        // Front jib sail
        ctx.fillStyle = pal.isNight ? '#B8C4DE' : '#EAE4D8';
        ctx.beginPath();
        ctx.moveTo(boatX - 0.5, boatY - 14);
        ctx.quadraticCurveTo(boatX - 8.5, boatY - 6, boatX - 7, boatY - 1);
        ctx.lineTo(boatX - 0.5, boatY - 1);
        ctx.closePath();
        ctx.fill();
        // Shaded wooden hull
        ctx.fillStyle = '#6B4837';
        ctx.beginPath();
        ctx.moveTo(boatX - 10, boatY + 0.5);
        ctx.lineTo(boatX + 13, boatY + 0.5);
        ctx.lineTo(boatX + 9.5, boatY + 4.5);
        ctx.lineTo(boatX - 6.5, boatY + 4.5);
        ctx.closePath();
        ctx.fill();

        // Raised right shoreline peninsula hill (firmly grounds the cottage & pines on land — NEVER floating on water!)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(w * 0.63, h);
        ctx.quadraticCurveTo(w * 0.72, h * 0.60, w * 0.85, h * 0.59);
        ctx.quadraticCurveTo(w * 0.96, h * 0.585, w + 30, h * 0.63);
        ctx.lineTo(w + 30, h);
        ctx.closePath();
        const penGrad = ctx.createLinearGradient(0, h * 0.59, 0, h * 0.86);
        penGrad.addColorStop(0, midCol[0]);
        penGrad.addColorStop(1, midCol[1]);
        ctx.fillStyle = penGrad;
        ctx.fill();
        if (season === 'winter' || !pal.isNight) {
          ctx.strokeStyle = season === 'winter' ? 'rgba(255,255,255,0.58)' : 'rgba(255,255,244,0.22)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.restore();

        // Midground left bank & sweeping meadow rolling smoothly across the shoreline
        drawHill(
          ctx, w, h, h * 0.675, 13, 1.9, 1.75,
          midCol[0], midCol[1],
          season === 'winter' ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,240,0.16)'
        );

        // Layered organic pine grove on LEFT shoreline (not 1 lonely triangle!)
        const pineLit = pal.isNight ? '#1D373C' : season === 'autumn' ? '#5E683E' : '#3E7552';
        const pineShd = pal.isNight ? '#102126' : season === 'autumn' ? '#3E4728' : '#254B34';
        const isSnow = season === 'winter';
        drawPineTree(ctx, w * 0.045, h * 0.68, 42, pineLit, pineShd, isSnow, false, t);
        drawPineTree(ctx, w * 0.088, h * 0.675, 56, pineLit, pineShd, isSnow, false, t);
        drawPineTree(ctx, w * 0.132, h * 0.695, 36, pineLit, pineShd, isSnow, false, t);

        // Pine grove framing the grounded cottage on the RIGHT shoreline peninsula
        drawPineTree(ctx, w * 0.775, h * 0.635, 42, pineLit, pineShd, isSnow, false, t);
        drawPineTree(ctx, w * 0.935, h * 0.642, 48, pineLit, pineShd, isSnow, false, t);
        drawPineTree(ctx, w * 0.972, h * 0.665, 36, pineLit, pineShd, isSnow, false, t);

        // Winding sunlit footpath leading from the cottage porch down across the hill
        ctx.save();
        ctx.strokeStyle =
          season === 'winter'
            ? (pal.isNight ? 'rgba(130, 148, 182, 0.32)' : 'rgba(196, 212, 232, 0.65)')
            : (pal.isNight ? 'rgba(116, 102, 86, 0.38)' : 'rgba(218, 198, 166, 0.62)');
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.858, h * 0.655);
        ctx.bezierCurveTo(w * 0.852, h * 0.69, w * 0.79, h * 0.70, w * 0.76, h * 0.76);
        ctx.stroke();
        ctx.restore();

        // Grounded 3D cottage resting solidly on the right peninsula (0px parallax!)
        drawCottage(ctx, w * 0.85, h * 0.632, 0.92, pal.glow, isSnow, t);

        // Foreground lush/snowy hill cradling all 8 interactive botanical flowers cleanly!
        drawHill(
          ctx, w, h, h * 0.745, 10, 2.1, 0.65,
          fgCol[0], fgCol[1],
          season === 'winter' ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,244,0.14)'
        );

        // Gentle soft contour highlight / grass tufts (ZERO stray scratch ticks on winter snow!)
        if (season === 'winter') {
          // Subtle sparkling snow-drift sheen instead of dark dust scratches
          ctx.fillStyle = pal.isNight ? 'rgba(214,228,255,0.22)' : 'rgba(255,255,255,0.52)';
          [
            [0.14, 0.78, 0.08],
            [0.36, 0.80, 0.11],
            [0.62, 0.785, 0.09],
            [0.83, 0.79, 0.07],
          ].forEach(([cx, cy, rw]) => {
            ctx.beginPath();
            ctx.ellipse(w * cx, h * cy, w * rw, 3.2, -0.02, 0, Math.PI * 2);
            ctx.fill();
          });
        } else {
          // Clustered natural multi-blade grass tufts swaying softly across the meadow
          ctx.strokeStyle = pal.isNight ? 'rgba(130,192,150,0.22)' : 'rgba(255,255,242,0.24)';
          ctx.lineWidth = 1.15;
          ctx.lineCap = 'round';
          [0.06, 0.16, 0.27, 0.39, 0.49, 0.59, 0.70, 0.82, 0.92].forEach((tx, idx) => {
            const gx = w * tx;
            const gy = h * (0.77 + (idx % 3) * 0.015);
            const sw = Math.sin(t * 1.3 + idx * 0.9) * 2.4;
            [-4, 0, 4].forEach((ox, bi) => {
              const bh = bi === 1 ? 10 : 7.5;
              ctx.beginPath();
              ctx.moveTo(gx + ox * 0.6, gy);
              ctx.quadraticCurveTo(gx + ox + sw * 0.6, gy - bh * 0.6, gx + ox * 1.5 + sw, gy - bh);
              ctx.stroke();
            });
          });
        }

        // Seasonal atmospheric particles
        if (season === 'monsoon') {
          ctx.strokeStyle = 'rgba(220,242,255,0.34)';
          ctx.lineWidth = 1.1;
          PARTICLES.slice(0, 28).forEach((p) => {
            const ry = ((p.y + t * 0.9) % 1) * h;
            const rx = p.x * w - ry * 0.14;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 5, ry + 15);
            ctx.stroke();
          });
        } else if (season === 'autumn') {
          PARTICLES.slice(0, 18).forEach((p, i) => {
            const ly = ((p.y + t * 0.065 * (0.8 + p.z)) % 1) * h;
            const lx = (p.x * w + Math.sin(t * 0.8 + p.phase) * 20 + w) % w;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(t * 0.8 + p.phase);
            ctx.fillStyle = i % 2 === 0 ? '#DC7244' : '#EEAA4A';
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.2, 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
        } else if (season === 'winter') {
          PARTICLES.slice(0, 30).forEach((p) => {
            const sy = ((p.y + t * 0.036 * (0.75 + p.z)) % 1) * h;
            const sx = (p.x * w + Math.sin(t * 0.55 + p.phase) * 14 + w) % w;
            drawGlowOrb(ctx, sx, sy, (1.4 + p.r * 1.1) * p.z, `rgba(255,255,255,${0.22 + 0.42 * p.z})`);
          });
        } else {
          PARTICLES.slice(0, 16).forEach((p, i) => {
            const fy = pal.isNight
              ? h * (0.38 + p.y * 0.36) + Math.sin(t + p.phase) * 8
              : ((p.y + t * 0.044 * (0.8 + p.z)) % 1) * h;
            const fx = (p.x * w + Math.sin(t * 0.6 + p.phase) * 16 + w) % w;
            if (pal.isNight) {
              const a = 0.35 + 0.65 * Math.sin(t * 1.9 + p.phase) ** 2;
              drawGlowOrb(ctx, fx, fy, 8.5, `rgba(255,232,140,${a})`);
            } else {
              ctx.save();
              ctx.translate(fx, fy);
              ctx.rotate(t * 0.9 + p.phase);
              ctx.fillStyle = i % 2 === 0 ? 'rgba(248,184,204,0.84)' : 'rgba(255,234,242,0.84)';
              ctx.beginPath();
              ctx.ellipse(0, 0, 3.8, 1.9, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          });
        }
      }

      // Delicate film/paper grain for tactile painterly quality
      if (grainRef.current) {
        const pat = ctx.createPattern(grainRef.current, 'repeat');
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, w, h);
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [scene, skyKey, season, tiltRef, completedCount]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full block pointer-events-none"
      aria-hidden="true"
    />
  );
}
