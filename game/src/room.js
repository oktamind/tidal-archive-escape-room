// The room itself: every surface of The Tidal Archive is drawn procedurally
// on canvas — wallpaper, bookshelf, clock, window, painting, desk and the
// three-lock door — so the game ships no image files and loads nothing.

export const W = 1280;
export const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function text(ctx, str, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawSymbol(ctx, symbol, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r * 0.45, cy, r * 0.62, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else if (symbol === 'shell') {
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.75);
      ctx.quadraticCurveTo(cx + i * r * 0.42, cy, cx + i * r * 0.4, cy - r * 0.7 + Math.abs(i) * r * 0.18);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.78, r * 0.22, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'bell') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.65, cy + r * 0.55);
    ctx.quadraticCurveTo(cx - r * 0.55, cy - r * 0.5, cx, cy - r * 0.72);
    ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.5, cx + r * 0.65, cy + r * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.78, r * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'wave') {
    for (const dy of [-0.35, 0.15]) {
      ctx.beginPath();
      for (let x = -r; x <= r; x += 2) {
        const y = cy + dy * r + Math.sin((x / r) * Math.PI * 1.6) * r * 0.22;
        if (x === -r) ctx.moveTo(cx + x, y); else ctx.lineTo(cx + x, y);
      }
      ctx.stroke();
    }
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r * 0.45 : r * 0.9;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  } else { // key
    ctx.beginPath(); ctx.arc(cx - r * 0.35, cy, r * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.05, cy); ctx.lineTo(cx + r * 0.9, cy);
    ctx.moveTo(cx + r * 0.6, cy); ctx.lineTo(cx + r * 0.6, cy + r * 0.42);
    ctx.moveTo(cx + r * 0.9, cy); ctx.lineTo(cx + r * 0.9, cy + r * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWalls(ctx, state, t) {
  ctx.fillStyle = grad(ctx, 0, 64, 0, 620, [[0, '#17384a'], [0.55, '#12303f'], [1, '#0b2231']]);
  ctx.fillRect(0, 64, W, 556);
  // Diamond wallpaper, faint.
  ctx.strokeStyle = 'rgba(148,210,220,0.07)';
  ctx.lineWidth = 1;
  for (let x = -40; x < W; x += 56) {
    for (let y = 80; y < 470; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x + 28, y); ctx.lineTo(x + 56, y + 28); ctx.lineTo(x + 28, y + 56); ctx.lineTo(x, y + 28);
      ctx.closePath(); ctx.stroke();
    }
  }
  // Wainscot + skirting.
  fill(ctx, '#2a1d16', 0, 470, W, 8);
  ctx.fillStyle = grad(ctx, 0, 478, 0, 620, [[0, '#3a2a1e'], [1, '#241811']]);
  ctx.fillRect(0, 478, W, 142);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 30; x < W; x += 92) { rr(ctx, x, 492, 70, 108, 4); ctx.stroke(); }
  // Floor boards in perspective.
  ctx.fillStyle = grad(ctx, 0, 600, 0, 720, [[0, '#4a3421'], [1, '#2c1d12']]);
  ctx.beginPath();
  ctx.moveTo(0, 620); ctx.lineTo(W, 620); ctx.lineTo(W, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let i = 0; i <= 12; i += 1) {
    ctx.beginPath(); ctx.moveTo(i * 112 - 40, 720); ctx.lineTo(200 + i * 76, 620); ctx.stroke();
  }
  // Rug with a woven border and a chalk arrow toward the painting.
  ctx.save();
  ctx.translate(595, 612);
  ctx.scale(1, 0.16);
  ctx.beginPath(); ctx.arc(0, 0, 235, 0, Math.PI * 2);
  ctx.fillStyle = '#6e2434'; ctx.fill();
  ctx.lineWidth = 14; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 185, 0, Math.PI * 2);
  ctx.lineWidth = 8; ctx.strokeStyle = '#2e6f79'; ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(240,240,220,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(700, 618); ctx.lineTo(742, 606); ctx.lineTo(730, 600); ctx.moveTo(742, 606); ctx.lineTo(728, 612); ctx.stroke();
  // Rising tide water over the floorboards.
  const rise = 1 - state.timeLeft / (12 * 60);
  const waterY = 622 - rise * 26 + Math.sin(t * 1.4) * 1.5;
  ctx.fillStyle = 'rgba(38,140,160,0.34)';
  ctx.beginPath();
  ctx.moveTo(0, waterY);
  for (let x = 0; x <= W; x += 32) ctx.lineTo(x, waterY + Math.sin(t * 2 + x * 0.02) * 2.4);
  ctx.lineTo(W, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(170,240,250,0.5)';
  ctx.beginPath();
  for (let x = 0; x <= W; x += 32) {
    const y = waterY + Math.sin(t * 2 + x * 0.02) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawBookshelf(ctx) {
  fill(ctx, '#241610', 30, 112, 226, 384, 6);
  fill(ctx, '#3d2817', 38, 120, 210, 368, 4);
  const palette = ['#8c3b2e', '#2e6f79', '#c9973f', '#4a5d8f', '#6e2434', '#3f7a4e', '#7a4a8f', '#b0622f'];
  const gilded = { 0: 'moon', 1: 'shell', 2: 'bell' };
  for (let shelf = 0; shelf < 4; shelf += 1) {
    const top = 132 + shelf * 92;
    let x = 48;
    let i = 0;
    while (x < 226) {
      const bw = 13 + ((shelf * 7 + i * 11) % 9);
      const bh = 58 + ((shelf * 13 + i * 7) % 16);
      const isGilded = shelf < 3 && i === 4;
      fill(ctx, isGilded ? '#17384a' : palette[(shelf * 3 + i) % palette.length], x, top + 74 - bh, bw, bh, 2);
      fill(ctx, 'rgba(255,220,150,0.5)', x + 2, top + 74 - bh + 6, bw - 4, 2);
      if (isGilded) {
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
        rr(ctx, x - 1, top + 74 - bh - 1, bw + 2, bh + 2, 3); ctx.stroke();
        drawSymbol(ctx, gilded[shelf], x + bw / 2, top + 74 - bh / 2, 9, '#ffd166');
      }
      x += bw + 3; i += 1;
    }
    fill(ctx, '#241610', 42, top + 74, 202, 8, 2);
  }
  // Vent above the shelf.
  fill(ctx, '#0e2a38', 66, 74, 150, 34, 4);
  ctx.strokeStyle = '#5b8296'; ctx.lineWidth = 2; rr(ctx, 66, 74, 150, 34, 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,210,225,0.7)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(76, 82 + i * 7); ctx.lineTo(206, 82 + i * 7); ctx.stroke();
  }
}

function drawPlant(ctx, state, t) {
  // Pot.
  ctx.fillStyle = grad(ctx, 272, 520, 356, 600, [[0, '#a8542f'], [1, '#6e3420']]);
  ctx.beginPath();
  ctx.moveTo(278, 522); ctx.lineTo(350, 522); ctx.lineTo(340, 600); ctx.lineTo(288, 600);
  ctx.closePath(); ctx.fill();
  fill(ctx, '#c06a3a', 272, 508, 84, 18, 4);
  fill(ctx, '#2c1d12', 278, 510, 72, 8, 4);
  // Fronds.
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 0.8 + i) * 0.02;
    const len = 78 + (i % 3) * 22;
    const ex = 314 + Math.cos(a) * len;
    const ey = 512 + Math.sin(a) * len;
    ctx.strokeStyle = i % 2 ? '#2f7a4e' : '#3f9a5e';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(314, 512);
    ctx.quadraticCurveTo(314 + Math.cos(a) * len * 0.6, 512 + Math.sin(a) * len * 0.75, ex, ey + 16);
    ctx.stroke();
  }
  if (!state.flags.screwdriver) {
    // A glint in the soil: the screwdriver handle.
    ctx.save();
    ctx.translate(332, 502); ctx.rotate(0.7);
    fill(ctx, '#c9973f', -5, -22, 10, 24, 4);
    fill(ctx, '#d8dee2', -2, 2, 4, 16, 2);
    ctx.restore();
    const pulse = 0.5 + Math.sin(t * 4) * 0.5;
    ctx.fillStyle = `rgba(255,225,150,${0.35 + pulse * 0.5})`;
    ctx.beginPath(); ctx.arc(340, 486, 3 + pulse * 2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawClock(ctx, state, t) {
  fill(ctx, '#241610', 370, 112, 100, 344, 8);
  fill(ctx, '#3d2817', 378, 120, 84, 328, 6);
  // Face stopped at 7:42.
  ctx.beginPath(); ctx.arc(420, 176, 36, 0, Math.PI * 2);
  ctx.fillStyle = '#f2e6c8'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#4a3421'; ctx.lineWidth = i % 3 ? 2 : 4;
    ctx.beginPath();
    ctx.moveTo(420 + Math.cos(a) * 28, 176 + Math.sin(a) * 28);
    ctx.lineTo(420 + Math.cos(a) * 33, 176 + Math.sin(a) * 33);
    ctx.stroke();
  }
  const hourA = ((7.7 / 12) * Math.PI * 2) - Math.PI / 2;
  const minA = ((42 / 60) * Math.PI * 2) - Math.PI / 2;
  ctx.strokeStyle = '#241610'; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(420, 176); ctx.lineTo(420 + Math.cos(hourA) * 19, 176 + Math.sin(hourA) * 19); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(420, 176); ctx.lineTo(420 + Math.cos(minA) * 29, 176 + Math.sin(minA) * 29); ctx.stroke();
  ctx.beginPath(); ctx.arc(420, 176, 4, 0, Math.PI * 2); ctx.fillStyle = '#c9973f'; ctx.fill();
  // Glass pendulum case.
  fill(ctx, 'rgba(140,200,220,0.14)', 392, 226, 56, 170, 6);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; rr(ctx, 392, 226, 56, 170, 6); ctx.stroke();
  const swing = state.flags.clockWound ? Math.sin(t * 3.2) * 0.42 : 0.18;
  const px = 420 + Math.sin(swing) * 108;
  const py = 238 + Math.cos(swing) * 108;
  ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(420, 238); ctx.lineTo(px, py); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, py + 10, 15, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, px - 15, py - 5, px + 15, py + 25, [[0, '#ffe08a'], [1, '#b07f2a']]);
  ctx.fill();
  // Winding square + secret compartment.
  fill(ctx, '#0e2a38', 412, 410, 16, 16, 3);
  ctx.strokeStyle = '#c9973f'; rr(ctx, 412, 410, 16, 16, 3); ctx.stroke();
  if (state.flags.clockWound) {
    fill(ctx, '#120b06', 392, 428, 56, 20, 3);
    text(ctx, 'EMPTY', 420, 438, 10, '#8a6a3a', 'center', '700', 'Arial, sans-serif');
  }
}

function drawWindow(ctx, t) {
  // Arched window onto moonlit water.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(500, 396); ctx.lineTo(500, 190);
  ctx.quadraticCurveTo(500, 96, 566, 96);
  ctx.quadraticCurveTo(632, 96, 632, 190);
  ctx.lineTo(632, 396); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 96, 0, 396, [[0, '#0a1e3a'], [0.55, '#123a5c'], [1, '#1b5a72']]);
  ctx.fillRect(500, 96, 132, 300);
  // Stars + moon.
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  for (let i = 0; i < 26; i += 1) {
    const sx = 508 + ((i * 47) % 116);
    const sy = 110 + ((i * 31) % 130);
    ctx.fillRect(sx, sy, 2, 2);
  }
  const glow = ctx.createRadialGradient(596, 150, 4, 596, 150, 52);
  glow.addColorStop(0, 'rgba(255,244,200,0.85)');
  glow.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = glow; ctx.fillRect(530, 84, 132, 132);
  ctx.beginPath(); ctx.arc(596, 150, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#f7ecc4'; ctx.fill();
  ctx.beginPath(); ctx.arc(588, 144, 4, 0, Math.PI * 2); ctx.fillStyle = '#e2d2a2'; ctx.fill();
  // Sea + moon path.
  ctx.fillStyle = '#0d3a52'; ctx.fillRect(500, 268, 132, 128);
  ctx.strokeStyle = 'rgba(180,235,250,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const y = 282 + i * 16;
    ctx.beginPath();
    for (let x = 500; x <= 632; x += 8) {
      const yy = y + Math.sin(t * 1.6 + x * 0.06 + i) * 2;
      if (x === 500) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(247,236,196,0.35)';
  ctx.beginPath();
  ctx.moveTo(588, 268); ctx.lineTo(606, 268); ctx.lineTo(620, 396); ctx.lineTo(572, 396);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3d2817'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(500, 396); ctx.lineTo(500, 190);
  ctx.quadraticCurveTo(500, 96, 566, 96);
  ctx.quadraticCurveTo(632, 96, 632, 190);
  ctx.lineTo(632, 396); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(566, 100); ctx.lineTo(566, 396); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(500, 252); ctx.lineTo(632, 252); ctx.stroke();
  fill(ctx, '#2a1d16', 488, 394, 156, 12, 3);
}

function drawPainting(ctx, state, t) {
  fill(ctx, '#6e4a1e', 644, 108, 242, 184, 6);
  fill(ctx, '#c9973f', 652, 116, 226, 168, 3);
  ctx.save();
  rr(ctx, 660, 124, 210, 152, 2); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 124, 0, 276, [[0, '#2a3a6e'], [0.6, '#7a4a6e'], [1, '#c96a4a']]);
  ctx.fillRect(660, 124, 210, 152);
  ctx.beginPath(); ctx.arc(820, 160, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c873'; ctx.fill();
  // Sea.
  ctx.fillStyle = '#17384a'; ctx.fillRect(660, 224, 210, 52);
  ctx.strokeStyle = 'rgba(190,235,250,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    for (let x = 660; x <= 870; x += 10) {
      const y = 236 + i * 14 + Math.sin(x * 0.05 + i * 2) * 2;
      if (x === 660) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Rocks + lighthouse.
  ctx.fillStyle = '#241a20';
  ctx.beginPath();
  ctx.moveTo(676, 276); ctx.lineTo(706, 216); ctx.lineTo(744, 232); ctx.lineTo(764, 276);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    fill(ctx, i % 2 ? '#e8e0cc' : '#b03a2e', 712 + i * 1.6, 224 - i * 17, 26 - i * 3, 17);
  }
  fill(ctx, '#241a20', 716, 128, 20, 14, 2);
  ctx.beginPath(); ctx.arc(726, 135, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9a8'; ctx.fill();
  // Beam.
  const beam = ctx.createLinearGradient(726, 135, 868, 190);
  beam.addColorStop(0, 'rgba(255,233,168,0.55)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(730, 132); ctx.lineTo(868, 168); ctx.lineTo(868, 214); ctx.closePath(); ctx.fill();
  if (state.flags.power) {
    // The clue hidden in plain sight, revealed by UV.
    ctx.fillStyle = 'rgba(90,40,160,0.28)';
    ctx.fillRect(660, 124, 210, 152);
    const pulse = 0.75 + Math.sin(t * 3) * 0.25;
    ctx.save();
    ctx.shadowColor = '#b78bff';
    ctx.shadowBlur = 18 * pulse;
    text(ctx, '7 · 4 · 2', 806, 206, 42, '#e6d4ff');
    ctx.restore();
    text(ctx, 'written in the light', 806, 240, 13, '#cdb2ff', 'center', 'italic 600');
  }
  ctx.restore();
  if (state.flags.power) {
    // UV lamp bar above the frame.
    fill(ctx, '#241a3a', 700, 96, 130, 10, 5);
    ctx.fillStyle = 'rgba(167,120,255,0.85)';
    rr(ctx, 706, 99, 118, 4, 2); ctx.fill();
    const spill = ctx.createLinearGradient(0, 106, 0, 292);
    spill.addColorStop(0, 'rgba(150,100,255,0.20)');
    spill.addColorStop(1, 'rgba(150,100,255,0)');
    ctx.fillStyle = spill;
    ctx.beginPath(); ctx.moveTo(706, 106); ctx.lineTo(824, 106); ctx.lineTo(878, 292); ctx.lineTo(652, 292); ctx.closePath(); ctx.fill();
  }
}

function drawDesk(ctx, state, t) {
  // Lamp glow.
  const glow = ctx.createRadialGradient(548, 438, 8, 548, 438, 190);
  glow.addColorStop(0, state.flags.power ? 'rgba(255,214,140,0.42)' : 'rgba(255,214,140,0.16)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow; ctx.fillRect(340, 250, 420, 380);
  // Body + top.
  fill(ctx, '#2a1a10', 500, 492, 330, 108, 6);
  ctx.fillStyle = grad(ctx, 500, 470, 830, 496, [[0, '#5a3d22'], [1, '#3d2817']]);
  rr(ctx, 492, 470, 346, 26, 5); ctx.fill();
  fill(ctx, '#1d120a', 516, 600, 18, 22); fill(ctx, '#1d120a', 796, 600, 18, 22);
  // Drawer: shut, or sprung open with the crank inside.
  if (state.flags.drawerOpen) {
    fill(ctx, '#120b06', 596, 506, 170, 62, 4);
    fill(ctx, '#4a3421', 588, 540, 186, 40, 4);
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; rr(ctx, 588, 540, 186, 40, 4); ctx.stroke();
    if (!state.flags.crank) { /* crank already taken into inventory */ }
    text(ctx, 'DRAWER OPEN', 681, 522, 12, '#ffd166', 'center', '700', 'Arial, sans-serif');
  } else {
    fill(ctx, '#3d2817', 596, 506, 170, 62, 4);
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; rr(ctx, 596, 506, 170, 62, 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(681, 537, 9, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.stroke();
    ctx.beginPath(); ctx.arc(681, 534, 3, 0, Math.PI * 2); ctx.fillStyle = '#ffd166'; ctx.fill();
  }
  // Papers, tide chart, mug.
  ctx.save(); ctx.translate(640, 462); ctx.rotate(-0.06);
  fill(ctx, '#f2e6c8', -52, -14, 104, 28, 2);
  ctx.strokeStyle = '#2e6f79'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = -46; x <= 46; x += 6) {
    const y = Math.sin(x * 0.12) * 6;
    if (x === -46) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  fill(ctx, '#b03a2e', 756, 446, 26, 26, 4);
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(786, 459, 8, -1.2, 1.2); ctx.stroke();
  // Lamp.
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(540, 472); ctx.lineTo(540, 430); ctx.lineTo(556, 414); ctx.stroke();
  ctx.fillStyle = state.flags.power ? '#ffd166' : '#8a7a5a';
  ctx.beginPath();
  ctx.moveTo(538, 416); ctx.lineTo(580, 416); ctx.lineTo(568, 392); ctx.lineTo(550, 392);
  ctx.closePath(); ctx.fill();
  // Books stack.
  fill(ctx, '#6e2434', 792, 452, 44, 10, 2);
  fill(ctx, '#2e6f79', 796, 442, 38, 10, 2);
  void t;
}

function drawFuseBox(ctx, state, t) {
  fill(ctx, '#1d2b33', 884, 292, 62, 96, 6);
  ctx.strokeStyle = state.flags.power ? '#ffd166' : '#5b8296';
  ctx.lineWidth = 2; rr(ctx, 884, 292, 62, 96, 6); ctx.stroke();
  // Lightning bolt over the fuse socket.
  ctx.fillStyle = state.flags.power ? '#ffd166' : '#5b8296';
  ctx.beginPath();
  ctx.moveTo(920, 304); ctx.lineTo(906, 322); ctx.lineTo(914, 322);
  ctx.lineTo(908, 336); ctx.lineTo(926, 316); ctx.lineTo(917, 316);
  ctx.closePath(); ctx.fill();
  if (state.flags.power) {
    fill(ctx, 'rgba(255,224,138,0.9)', 903, 338, 24, 34, 6);
    const pulse = 0.5 + Math.sin(t * 5) * 0.5;
    ctx.fillStyle = `rgba(123,241,168,${0.5 + pulse * 0.5})`;
    ctx.beginPath(); ctx.arc(915, 380, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    fill(ctx, '#0a141a', 903, 338, 24, 34, 6);
    ctx.strokeStyle = '#41565f'; rr(ctx, 903, 338, 24, 34, 6); ctx.stroke();
    ctx.fillStyle = '#e05252';
    ctx.beginPath(); ctx.arc(915, 380, 4, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'FUSE', 915, 402, 11, '#9fc4d4', 'center', '700', 'Arial, sans-serif');
}

function lockPlaque(ctx, x, y, label, open) {
  fill(ctx, open ? '#14532d' : '#3a1420', x, y, 196, 24, 12);
  ctx.strokeStyle = open ? '#7bf1a8' : '#e05252'; ctx.lineWidth = 1.5;
  rr(ctx, x, y, 196, 24, 12); ctx.stroke();
  text(ctx, open ? `${label} · OPEN` : `${label} · LOCKED`, x + 98, y + 12, 12.5,
    open ? '#b8ffd2' : '#ffb3b3', 'center', '800', 'Arial, sans-serif');
}

function drawDoor(ctx, state, t) {
  const openAll = state.locks.keypad && state.locks.dial && state.locks.key;
  // Frame + riveted steel door.
  fill(ctx, '#1a120b', 952, 86, 286, 522, 10);
  ctx.fillStyle = grad(ctx, 960, 94, 1230, 600, [[0, '#37505e'], [0.5, '#243b47'], [1, '#182b35']]);
  rr(ctx, 960, 94, 270, 506, 8); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; rr(ctx, 960, 94, 270, 506, 8); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  for (let i = 0; i < 9; i += 1) {
    for (const x of [974, 1216]) {
      ctx.beginPath(); ctx.arc(x, 116 + i * 58, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (openAll) {
    // Dawn through the open door.
    ctx.save();
    rr(ctx, 978, 110, 234, 474, 6); ctx.clip();
    ctx.fillStyle = grad(ctx, 0, 110, 0, 584, [[0, '#ffd9a0'], [0.5, '#ff9e7a'], [1, '#2e7a8f']]);
    ctx.fillRect(978, 110, 234, 474);
    ctx.beginPath(); ctx.arc(1095, 330, 52, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3cf'; ctx.fill();
    ctx.fillStyle = '#1b5a72'; ctx.fillRect(978, 400, 234, 184);
    ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      for (let x = 978; x <= 1212; x += 10) {
        const y = 424 + i * 26 + Math.sin(t * 2 + x * 0.04 + i) * 3;
        if (x === 978) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    text(ctx, 'THE TIDE ARCHIVE', 1095, 150, 19, '#5a2e1e');
    text(ctx, 'you are out', 1095, 180, 16, '#7a3b2e', 'center', 'italic 600');
    return;
  }
  // Porthole.
  ctx.beginPath(); ctx.arc(1095, 168, 46, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 1049, 122, 1141, 214, [[0, '#1b5a72'], [1, '#0a2436']]);
  ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  ctx.beginPath(); ctx.arc(1078, 150, 12, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(247,236,196,0.9)'; ctx.fill();
  ctx.strokeStyle = 'rgba(190,235,250,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 1056; x <= 1134; x += 8) {
    const y = 192 + Math.sin(t * 2.2 + x * 0.08) * 3;
    if (x === 1056) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  text(ctx, 'ARCHIVE DOOR', 1095, 228, 13, '#cfe6ef', 'center', '800', 'Arial, sans-serif');

  // Lock 1: keypad panel.
  fill(ctx, '#101e26', 978, 238, 234, 104, 8);
  ctx.strokeStyle = state.locks.keypad ? '#7bf1a8' : '#5b8296'; ctx.lineWidth = 2;
  rr(ctx, 978, 238, 234, 104, 8); ctx.stroke();
  lockPlaque(ctx, 990, 246, '1 · KEYPAD', state.locks.keypad);
  const lit = state.flags.power;
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const bx = 1000 + c * 34;
      const by = 280 + r * 20;
      fill(ctx, lit ? '#274b5c' : '#16242c', bx, by, 28, 16, 4);
      text(ctx, String(r * 3 + c + 1), bx + 14, by + 8, 11, lit ? '#bfe9f5' : '#41565f', 'center', '700', 'Arial, sans-serif');
    }
  }
  fill(ctx, lit ? '#0d2b1a' : '#0a141a', 1112, 280, 84, 34, 5);
  text(ctx, state.locks.keypad ? '7 4 2 ✓' : (lit ? '· · ·' : 'NO POWER'), 1154, 297, 15,
    state.locks.keypad ? '#7bf1a8' : (lit ? '#8be9fd' : '#e05252'), 'center', '800', 'Arial, sans-serif');
  text(ctx, state.locks.keypad ? 'drawer sprung open' : (lit ? 'click to enter code' : 'needs a fuse'),
    1154, 328, 11.5, '#9fc4d4', 'center', '600', 'Arial, sans-serif');

  // Lock 2: three symbol dials.
  fill(ctx, '#101e26', 978, 356, 234, 104, 8);
  ctx.strokeStyle = state.locks.dial ? '#7bf1a8' : '#5b8296'; ctx.lineWidth = 2;
  rr(ctx, 978, 356, 234, 104, 8); ctx.stroke();
  lockPlaque(ctx, 990, 364, '2 · DIALS', state.locks.dial);
  state.dials.forEach((symbol, i) => {
    const cx = 1032 + i * 64;
    const cy = 422;
    ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2);
    ctx.fillStyle = grad(ctx, cx - 27, cy - 27, cx + 27, cy + 27, [[0, '#4a3421'], [1, '#241610']]);
    ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#c9973f'; ctx.stroke();
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255,209,102,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
      ctx.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
      ctx.stroke();
    }
    drawSymbol(ctx, symbol, cx, cy, 15, state.locks.dial ? '#7bf1a8' : '#ffd166');
  });

  // Lock 3: brass keyhole.
  fill(ctx, '#101e26', 978, 474, 234, 104, 8);
  ctx.strokeStyle = state.locks.key ? '#7bf1a8' : '#5b8296'; ctx.lineWidth = 2;
  rr(ctx, 978, 474, 234, 104, 8); ctx.stroke();
  lockPlaque(ctx, 990, 482, '3 · BRASS KEY', state.locks.key);
  ctx.beginPath(); ctx.arc(1052, 540, 24, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 1028, 516, 1076, 564, [[0, '#ffe08a'], [1, '#9a6e24']]);
  ctx.fill();
  ctx.beginPath(); ctx.arc(1052, 532, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#120b06'; ctx.fill();
  fill(ctx, '#120b06', 1047, 532, 10, 18, 3);
  text(ctx, state.flags.brasskey ? 'use the brass key' : 'the key is in the room',
    1148, 540, 13, '#9fc4d4', 'center', '600', 'Arial, sans-serif');
}

function drawDust(ctx, t) {
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  for (let i = 0; i < 34; i += 1) {
    const x = ((i * 173 + t * (6 + (i % 5))) % 1240) + 20;
    const y = 110 + ((i * 89) % 460) + Math.sin(t * 0.7 + i) * 8;
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLanternsAndCrates(ctx, t) {
  // Hanging harbour lanterns: warm pools against the teal dark.
  for (const [lx, phase] of [[306, 0], [902, 2.1]]) {
    const sway = Math.sin(t * 0.9 + phase) * 4;
    ctx.strokeStyle = '#241610'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 64); ctx.lineTo(lx + sway, 104); ctx.stroke();
    const glow = ctx.createRadialGradient(lx + sway, 122, 4, lx + sway, 122, 86);
    glow.addColorStop(0, 'rgba(255,196,110,0.5)');
    glow.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(lx - 86, 36, 172, 172);
    fill(ctx, '#241610', lx + sway - 13, 104, 26, 8, 3);
    fill(ctx, 'rgba(255,214,140,0.92)', lx + sway - 10, 112, 20, 24, 5);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
    rr(ctx, lx + sway - 10, 112, 20, 24, 5); ctx.stroke();
    fill(ctx, '#241610', lx + sway - 13, 136, 26, 7, 3);
  }
  // Salt crates and bottles stacked by the shelf.
  fill(ctx, '#4a3421', 8, 556, 86, 64, 4);
  ctx.strokeStyle = '#2a1d16'; ctx.lineWidth = 3;
  rr(ctx, 8, 556, 86, 64, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 556); ctx.lineTo(94, 620); ctx.moveTo(94, 556); ctx.lineTo(8, 620); ctx.stroke();
  fill(ctx, '#5a3d22', 22, 512, 62, 46, 4);
  ctx.strokeStyle = '#2a1d16'; rr(ctx, 22, 512, 62, 46, 4); ctx.stroke();
  for (const [bx, color] of [[104, '#2e7a6e'], [122, '#7a4a2e']]) {
    fill(ctx, color, bx, 574, 14, 46, 5);
    fill(ctx, color, bx + 4, 560, 6, 16, 2);
    fill(ctx, 'rgba(255,255,255,0.35)', bx + 3, 580, 3, 30, 2);
  }
}

export function drawRoom(ctx, state, t) {
  drawWalls(ctx, state, t);
  drawLanternsAndCrates(ctx, t);
  drawWindow(ctx, t);
  drawBookshelf(ctx);
  drawPlant(ctx, state, t);
  drawClock(ctx, state, t);
  drawPainting(ctx, state, t);
  drawDesk(ctx, state, t);
  drawFuseBox(ctx, state, t);
  drawDoor(ctx, state, t);
  drawDust(ctx, t);
  // Particles from pickups and unlocks.
  for (const p of state.particles) {
    const alpha = Math.max(0, 1 - p.age / p.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Vignette.
  const v = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 64, W, 556);
}
