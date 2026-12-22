// HUD, inventory, message plaque and overlay screens for The Tidal Archive.
// The inventory bar and the three-lock checklist stay visible in every play
// screenshot: found items, lock state and the rising tide read at a glance.

import { ITEMS, locksOpen, scoreFor } from './puzzles.js';
import { drawSymbol } from './room.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, str, x, y, size, color, align = 'center', weight = '700', font = 'Arial, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  if (item === 'screwdriver') {
    ctx.rotate(0.7);
    fill(ctx, '#c9973f', -6, -24, 12, 26, 5);
    fill(ctx, '#8a6a3a', -6, -16, 12, 4);
    fill(ctx, '#d8dee2', -2.5, 2, 5, 22, 2);
  } else if (item === 'fuse') {
    fill(ctx, 'rgba(170,230,250,0.35)', -10, -22, 20, 44, 9);
    ctx.strokeStyle = '#bfe9f5'; ctx.lineWidth = 2; rr(ctx, -10, -22, 20, 44, 9); ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(-5, -4); ctx.lineTo(5, 6); ctx.lineTo(0, 20); ctx.stroke();
    fill(ctx, '#8a97a3', -11, -27, 22, 7, 2);
    fill(ctx, '#8a97a3', -11, 20, 22, 7, 2);
  } else if (item === 'crank') {
    ctx.strokeStyle = '#d8b25e'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-18, 16); ctx.lineTo(-18, -8); ctx.lineTo(10, -8); ctx.lineTo(10, 12);
    ctx.stroke();
    fill(ctx, '#6e4a1e', 3, 10, 14, 12, 4);
    ctx.beginPath(); ctx.arc(-18, 18, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe08a'; ctx.fill();
  } else if (item === 'journal') {
    fill(ctx, '#6e2434', -17, -23, 34, 46, 4);
    fill(ctx, '#f2e6c8', -13, -19, 27, 38, 2);
    ctx.strokeStyle = '#2e6f79'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath(); ctx.moveTo(-8, -10 + i * 8); ctx.lineTo(9, -10 + i * 8); ctx.stroke();
    }
    drawSymbol(ctx, 'wave', 0, 14, 7, '#2e6f79');
  } else if (item === 'brasskey') {
    drawSymbol(ctx, 'key', 0, 0, 24, '#ffd166');
  }
  ctx.restore();
}

// Inventory slot rectangles, shared with input handling in main.js.
export function inventorySlots(state) {
  return state.inventory.map((item, i) => ({ item, x: 196 + i * 118, y: 640, w: 108, h: 68 }));
}

export function drawHud(ctx, state, t) {
  fill(ctx, '#08141d', 0, 0, 1280, 64);
  fill(ctx, '#c9973f', 0, 62, 1280, 2);
  text(ctx, 'THE TIDAL ARCHIVE', 24, 25, 23, '#f2e6c8', 'left', '800', 'Georgia, serif');
  text(ctx, 'escape before the tide takes the room', 24, 48, 12.5, '#8fb8c8', 'left', '600');
  // Lock checklist.
  const locks = [
    ['1 KEYPAD', state.locks.keypad],
    ['2 DIALS', state.locks.dial],
    ['3 BRASS KEY', state.locks.key],
  ];
  locks.forEach(([label, open], i) => {
    const x = 430 + i * 158;
    fill(ctx, open ? '#14532d' : '#1a2c38', x, 13, 146, 38, 19);
    ctx.strokeStyle = open ? '#7bf1a8' : '#41565f'; ctx.lineWidth = 1.5;
    rr(ctx, x, 13, 146, 38, 19); ctx.stroke();
    text(ctx, open ? `✓ ${label}` : `🔒 ${label}`.replace('🔒 ', '✕ '), x + 73, 32, 14.5,
      open ? '#b8ffd2' : '#cfe6ef', 'center', '800');
  });
  // Tide timer.
  const urgent = state.timeLeft < 120 && state.screen === 'play';
  const pulse = urgent ? 0.6 + Math.sin(t * 6) * 0.4 : 1;
  fill(ctx, urgent ? `rgba(90,20,28,${pulse})` : '#1a2c38', 1086, 10, 170, 44, 10);
  ctx.strokeStyle = urgent ? '#e05252' : '#2e6f79'; ctx.lineWidth = 2;
  rr(ctx, 1086, 10, 170, 44, 10); ctx.stroke();
  text(ctx, `🌊 TIDE ${fmtTime(state.timeLeft)}`.replace('🌊 ', '~ '), 1171, 32, 21,
    urgent ? '#ffb3b3' : '#bfe9f5', 'center', '800');
}

export function drawMessage(ctx, state) {
  // Parchment plaque above the inventory: what just happened, in plain words.
  fill(ctx, 'rgba(8,20,29,0.88)', 150, 574, 680, 40, 10);
  ctx.strokeStyle = 'rgba(201,151,63,0.75)'; ctx.lineWidth = 1.5;
  rr(ctx, 150, 574, 680, 40, 10); ctx.stroke();
  const msg = state.message;
  const size = msg.length > 92 ? 14.5 : 16.5;
  text(ctx, msg, 490, 594, size, '#f2e6c8', 'center', '600', 'Georgia, serif');
}

export function drawInventory(ctx, state) {
  fill(ctx, '#08141d', 0, 620, 1280, 100);
  fill(ctx, '#c9973f', 0, 620, 1280, 2);
  text(ctx, 'INVENTORY', 96, 652, 15, '#c9973f', 'center', '800');
  text(ctx, 'what you have found', 96, 676, 11.5, '#8fb8c8', 'center', '600');
  const slots = inventorySlots(state);
  if (slots.length === 0) {
    text(ctx, 'empty hands — search the room (click / tap, or Tab + Enter)', 470, 674, 15, '#5b8296', 'center', '600');
  }
  for (const slot of slots) {
    const selected = state.selected === slot.item;
    fill(ctx, selected ? '#274b5c' : '#12242f', slot.x, slot.y, slot.w, slot.h, 10);
    ctx.strokeStyle = selected ? '#ffd166' : '#2e4a5a';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    drawItemIcon(ctx, slot.item, slot.x + slot.w / 2, slot.y + 27, 0.82);
    text(ctx, ITEMS[slot.item].name, slot.x + slot.w / 2, slot.y + 56, 12.5, '#f2e6c8', 'center', '700');
  }
  // Hint / pause / mute affordances.
  const buttons = [['HINT (H)', 1010], ['PAUSE (P)', 1112]];
  for (const [label, x] of buttons) {
    fill(ctx, '#1a2c38', x, 642, 92, 40, 10);
    ctx.strokeStyle = '#2e6f79'; ctx.lineWidth = 1.5;
    rr(ctx, x, 642, 92, 40, 10); ctx.stroke();
    text(ctx, label, x + 46, 662, 13, '#bfe9f5', 'center', '800');
  }
  text(ctx, `${locksOpen(state)}/3 locks open`, 1107, 700, 12.5, '#8fb8c8', 'center', '700');
}

export function drawHover(ctx, state, hotspots) {
  const id = state.hover || (state.focusIndex >= 0 ? hotspots[state.focusIndex]?.id : null);
  if (!id || state.screen !== 'play') return;
  const spot = hotspots.find((h) => h.id === id);
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 6]);
  rr(ctx, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  const label = spot.label;
  ctx.font = '800 15px Arial, sans-serif';
  const w = ctx.measureText(label).width + 26;
  const lx = Math.min(1272 - w, Math.max(8, spot.x + spot.w / 2 - w / 2));
  const ly = spot.y > 150 ? spot.y - 40 : spot.y + spot.h + 8;
  fill(ctx, 'rgba(8,20,29,0.94)', lx, ly, w, 30, 15);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5;
  rr(ctx, lx, ly, w, 30, 15); ctx.stroke();
  text(ctx, label, lx + w / 2, ly + 15, 15, '#ffe9a8', 'center', '800');
  ctx.restore();
}

function dim(ctx, alpha = 0.62) {
  fill(ctx, `rgba(4,10,16,${alpha})`, 0, 64, 1280, 556);
}

export function drawTitle(ctx, state, t) {
  dim(ctx, 0.58);
  const bob = Math.sin(t * 1.6) * 4;
  text(ctx, 'THE TIDAL ARCHIVE', 640, 196 + bob, 72, '#f2e6c8', 'center', '800', 'Georgia, serif');
  text(ctx, 'an escape room in one flooded room', 640, 244 + bob, 22, '#bfe9f5', 'center', 'italic 600', 'Georgia, serif');
  const lines = [
    'The archivist locked you in — or the tide did. Either way, the door holds',
    'three locks: a KEYPAD, three symbol DIALS, and a BRASS KEY.',
    'Chain the room\u2019s clues in order. You have 12 minutes before the water wins.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 306 + i * 30, 19, '#e8f2f5', 'center', '600', 'Georgia, serif'));
  // Three lock chips.
  ['1 · KEYPAD', '2 · DIALS', '3 · BRASS KEY'].forEach((label, i) => {
    const x = 400 + i * 176;
    fill(ctx, 'rgba(18,36,47,0.95)', x, 408, 160, 44, 22);
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2;
    rr(ctx, x, 408, 160, 44, 22); ctx.stroke();
    text(ctx, label, x + 80, 430, 16, '#ffd166', 'center', '800');
  });
  const pulse = 0.72 + Math.sin(t * 4) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS ENTER TO BEGIN', 640, 512, 24, '#7bf1a8', 'center', '800');
  ctx.globalAlpha = 1;
  text(ctx, 'mouse / touch to search · Tab + Enter works too · H hint · P pause · M mute',
    640, 552, 15, '#8fb8c8', 'center', '600');
  void state;
}

// Keypad overlay geometry, shared with input handling.
export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r += 1) {
  for (let c = 0; c < 3; c += 1) {
    const label = r < 3 ? String(r * 3 + c + 1) : ['C', '0', 'E'][c];
    KEYPAD_KEYS.push({ label, x: 536 + c * 76, y: 356 + r * 62, w: 64, h: 50 });
  }
}

export function drawKeypad(ctx, state) {
  dim(ctx, 0.55);
  const shakeX = state.shake > 0 ? Math.sin(state.elapsed * 70) * 7 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  fill(ctx, '#101e26', 496, 140, 288, 478, 18);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3;
  rr(ctx, 496, 140, 288, 478, 18); ctx.stroke();
  text(ctx, 'LOCK 1 · KEYPAD', 640, 178, 24, '#ffd166', 'center', '800');
  text(ctx, 'three digits, hidden in plain sight', 640, 208, 14.5, '#8fb8c8', 'center', 'italic 600', 'Georgia, serif');
  fill(ctx, '#0d2b1a', 536, 232, 208, 64, 10);
  ctx.strokeStyle = '#2e7a4e'; ctx.lineWidth = 2;
  rr(ctx, 536, 232, 208, 64, 10); ctx.stroke();
  const shown = (state.keypadEntry + '···').slice(0, 3).split('').join(' ');
  text(ctx, shown, 640, 264, 40, '#7bf1a8', 'center', '800');
  text(ctx, state.flags.power ? 'UV light woke the painting\u2019s secret' : 'no power',
    640, 322, 14, '#cdb2ff', 'center', '600');
  for (const key of KEYPAD_KEYS) {
    const isEnter = key.label === 'E';
    fill(ctx, isEnter ? '#14532d' : '#1d3a4a', key.x, key.y, key.w, key.h, 10);
    ctx.strokeStyle = isEnter ? '#7bf1a8' : '#41565f'; ctx.lineWidth = 1.5;
    rr(ctx, key.x, key.y, key.w, key.h, 10); ctx.stroke();
    text(ctx, isEnter ? 'OPEN' : key.label, key.x + key.w / 2, key.y + key.h / 2,
      isEnter ? 15 : 24, isEnter ? '#b8ffd2' : '#e8f2f5', 'center', '800');
  }
  text(ctx, 'type digits · Enter = open · Esc = step back', 640, 606, 13, '#8fb8c8', 'center', '600');
  ctx.restore();
}

// Dial overlay geometry, shared with input handling.
export const DIAL_CENTERS = [478, 640, 802].map((x) => ({ x, y: 368, r: 74 }));

export function drawDial(ctx, state, t) {
  dim(ctx, 0.55);
  fill(ctx, '#101e26', 330, 150, 620, 420, 18);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3;
  rr(ctx, 330, 150, 620, 420, 18); ctx.stroke();
  text(ctx, 'LOCK 2 · SYMBOL DIALS', 640, 196, 26, '#ffd166', 'center', '800');
  text(ctx, 'the bookshelf remembers the order — click a dial to turn it',
    640, 230, 16, '#bfe9f5', 'center', 'italic 600', 'Georgia, serif');
  state.dials.forEach((symbol, i) => {
    const { x, y, r } = DIAL_CENTERS[i];
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(x - 24, y - 24, 10, x, y, r);
    g.addColorStop(0, '#5a3d22');
    g.addColorStop(1, '#241610');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#c9973f'; ctx.stroke();
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (r - 12), y + Math.sin(a) * (r - 12));
      ctx.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    drawSymbol(ctx, symbol, x, y, 40, '#ffd166');
    text(ctx, symbol.toUpperCase(), x, y + r + 26, 16, '#f2e6c8', 'center', '800');
    const bob = Math.sin(t * 3 + i) * 3;
    text(ctx, '↻', x + r - 6, y - r + 8 + bob, 24, '#8be9fd', 'center', '800');
  });
  text(ctx, 'Esc = step back', 640, 542, 14, '#8fb8c8', 'center', '600');
}

export function drawEnd(ctx, state, won) {
  dim(ctx, won ? 0.28 : 0.66);
  fill(ctx, 'rgba(8,20,29,0.92)', 340, 188, 600, 330, 20);
  ctx.strokeStyle = won ? '#7bf1a8' : '#e05252'; ctx.lineWidth = 3;
  rr(ctx, 340, 188, 600, 330, 20); ctx.stroke();
  if (won) {
    text(ctx, 'YOU ESCAPED', 640, 248, 52, '#b8ffd2', 'center', '800', 'Georgia, serif');
    text(ctx, 'dawn over the harbour, journal dry, tide beaten', 640, 292, 18, '#bfe9f5', 'center', 'italic 600', 'Georgia, serif');
    const rows = [
      ['Time to spare', fmtTime(state.timeLeft)],
      ['Hints used', String(state.hintsUsed)],
      ['Searches made', String(state.clicks)],
      ['SCORE', String(scoreFor(state))],
    ];
    rows.forEach(([k, v], i) => {
      text(ctx, k, 500, 344 + i * 36, 18, '#8fb8c8', 'left', '600');
      text(ctx, v, 780, 344 + i * 36, 20, i === 3 ? '#ffd166' : '#f2e6c8', 'right', '800');
    });
  } else {
    text(ctx, 'THE TIDE WINS', 640, 258, 52, '#ffb3b3', 'center', '800', 'Georgia, serif');
    text(ctx, 'water over the desk, ink running, locks still holding', 640, 308, 18, '#bfe9f5', 'center', 'italic 600', 'Georgia, serif');
    text(ctx, `${locksOpen(state)} of 3 locks opened`, 640, 362, 22, '#f2e6c8', 'center', '800');
    text(ctx, 'the room resets as the tide falls — try the chain again', 640, 402, 16, '#8fb8c8', 'center', '600');
  }
  text(ctx, 'PRESS R OR CLICK TO PLAY AGAIN', 640, 486, 20, '#7bf1a8', 'center', '800');
}

export function drawPaused(ctx) {
  dim(ctx, 0.6);
  text(ctx, 'PAUSED', 640, 330, 56, '#f2e6c8', 'center', '800', 'Georgia, serif');
  text(ctx, 'the tide waits for no one — except now. P to resume.', 640, 382, 18, '#bfe9f5', 'center', '600');
}
