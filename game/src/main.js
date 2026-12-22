// Boot, input and the frame loop for The Tidal Archive.
// Mouse, touch and keyboard all drive the same puzzle rules in puzzles.js;
// ?shot=cover|keypad|dial|win stages deterministic screenshot scenes.

import { createAudio } from './audio.js';
import {
  HOTSPOTS, ITEMS, createState, hintFor, interact, pressKeypad, say, turnDial,
} from './puzzles.js';
import { H, W, drawRoom } from './room.js';
import {
  DIAL_CENTERS, KEYPAD_KEYS, drawDial, drawEnd, drawHover, drawHud,
  drawInventory, drawKeypad, drawMessage, drawPaused, drawTitle, inventorySlots,
} from './ui.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const audio = createAudio();
let state = createState();
let lastTs = 0;
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
window.addEventListener('resize', resize);
resize();

function playEvents(events) {
  for (const e of events) {
    if (e === 'beep') audio.beep(state.keypadEntry.length);
    else if (typeof audio[e] === 'function') audio[e]();
  }
  statusEl.textContent = state.message;
}

function startGame() {
  const keepMuted = audio.muted;
  state = createState();
  state.screen = 'play';
  if (keepMuted !== audio.muted) audio.toggleMute();
  say(state, 'Locked in. Search the room — the palm, the shelf, the painting. Open all three locks.');
  playEvents(['click']);
}

function useHint() {
  if (state.screen !== 'play') return;
  state.hintsUsed += 1;
  say(state, `Hint: ${hintFor(state)}`);
  playEvents(['click']);
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function handlePoint(p) {
  audio.unlock();
  if (state.paused) { state.paused = false; return; }
  if (state.screen === 'title') { startGame(); return; }
  if (state.screen === 'win' || state.screen === 'lose') { startGame(); return; }
  if (state.screen === 'keypad') {
    const key = KEYPAD_KEYS.find((k) => inside(p, k));
    if (key) playEvents(pressKeypad(state, key.label));
    else if (p.x < 496 || p.x > 784 || p.y < 140 || p.y > 618) state.screen = 'play';
    return;
  }
  if (state.screen === 'dial') {
    const idx = DIAL_CENTERS.findIndex((c) => Math.hypot(p.x - c.x, p.y - c.y) <= c.r + 14);
    if (idx >= 0) playEvents(turnDial(state, idx));
    else if (p.x < 330 || p.x > 950 || p.y < 150 || p.y > 570) state.screen = 'play';
    return;
  }
  // Play screen: inventory, buttons, then room hotspots.
  const slot = inventorySlots(state).find((s) => inside(p, s));
  if (slot) {
    state.selected = state.selected === slot.item ? null : slot.item;
    say(state, `${ITEMS[slot.item].name} — ${ITEMS[slot.item].blurb}`);
    playEvents(['click']);
    return;
  }
  if (inside(p, { x: 1010, y: 642, w: 92, h: 40 })) { useHint(); return; }
  if (inside(p, { x: 1112, y: 642, w: 92, h: 40 })) { state.paused = true; return; }
  const spot = [...HOTSPOTS].reverse().find((h) => inside(p, h));
  if (spot) {
    state.selected = null;
    playEvents(interact(state, spot.id));
  }
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  handlePoint(toLogical(event));
});
canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  const spot = state.screen === 'play' ? [...HOTSPOTS].reverse().find((h) => inside(p, h)) : null;
  state.hover = spot ? spot.id : null;
  canvas.style.cursor = spot || state.screen !== 'play' ? 'pointer' : 'default';
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  audio.unlock();
  if (key === 'm' || key === 'M') {
    const muted = audio.toggleMute();
    say(state, muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) { startGame(); return; }
  if ((state.screen === 'win' || state.screen === 'lose') && (key === 'r' || key === 'R' || key === 'Enter')) {
    startGame();
    return;
  }
  if (key === 'p' || key === 'P') { state.paused = !state.paused; return; }
  if (state.paused) return;
  if (state.screen === 'keypad') {
    if (/^[0-9]$/.test(key)) playEvents(pressKeypad(state, key));
    else if (key === 'Enter') playEvents(pressKeypad(state, 'E'));
    else if (key === 'Backspace') playEvents(pressKeypad(state, 'C'));
    else if (key === 'Escape') state.screen = 'play';
    return;
  }
  if (state.screen === 'dial') {
    if (key === '1' || key === '2' || key === '3') playEvents(turnDial(state, Number(key) - 1));
    else if (key === 'Escape' || key === 'Enter') state.screen = 'play';
    return;
  }
  if (state.screen !== 'play') return;
  if (key === 'h' || key === 'H') useHint();
  else if (key === 'Tab') {
    event.preventDefault();
    state.focusIndex = (state.focusIndex + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
    say(state, HOTSPOTS[state.focusIndex].label);
  } else if ((key === 'Enter' || key === ' ') && state.focusIndex >= 0) {
    event.preventDefault();
    playEvents(interact(state, HOTSPOTS[state.focusIndex].id));
  } else if (/^[1-9]$/.test(key)) {
    const slot = inventorySlots(state)[Number(key) - 1];
    if (slot) {
      state.selected = slot.item;
      say(state, `${ITEMS[slot.item].name} — ${ITEMS[slot.item].blurb}`);
    }
  }
});

// Deterministic screenshot staging: real game states, reached through the
// same rules a player uses, frozen at a flattering moment.
function stageShot(name) {
  state = createState();
  state.screen = 'play';
  const doId = (id) => interact(state, id);
  doId('plant'); doId('vent'); doId('fusebox');
  if (name === 'keypad') {
    doId('keypadlock');
    pressKeypad(state, '7'); pressKeypad(state, '4');
    state.particles = [];
    state.timeLeft = 9 * 60 + 41;
    say(state, 'The painting gave up its secret: 7 · 4 · 2.');
    return;
  }
  doId('keypadlock');
  pressKeypad(state, '7'); pressKeypad(state, '4'); pressKeypad(state, '2'); pressKeypad(state, 'E');
  doId('desk'); doId('clock');
  state.timeLeft = 8 * 60 + 17;
  if (name === 'dial') {
    state.dials = ['moon', 'shell', 'wave'];
    doId('diallock');
    state.particles = [];
    say(state, 'Moon, shell — one dial still wrong.');
    return;
  }
  if (name === 'win') {
    state.dials = ['moon', 'shell', 'wave'];
    state.screen = 'dial';
    // Turn the third dial wave -> star -> key -> moon -> shell -> bell.
    for (let i = 0; i < 5 && state.screen === 'dial'; i += 1) turnDial(state, 2);
    doId('keylock');
    state.timeLeft = 6 * 60 + 3;
    state.hintsUsed = 1;
    state.particles = [];
    return;
  }
  // cover: one lock open, clue glowing, inventory full, two locks waiting.
  state.particles = [];
  say(state, 'One lock open. The dials and the brass key still hold — moon, shell, bell.');
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  if (!state.paused && state.screen !== 'title') {
    state.elapsed += dt;
    if (state.screen === 'play' || state.screen === 'keypad' || state.screen === 'dial') {
      if (!shot) {
        state.timeLeft -= dt;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          state.screen = 'lose';
          playEvents(['lose']);
          say(state, 'The tide takes the archive. The locks hold.');
        }
      }
    }
    state.shake = Math.max(0, state.shake - dt);
    for (const p of state.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    state.particles = state.particles.filter((p) => p.age < p.life);
  }
  const t = shot ? 2.4 : ts / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#071018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  drawRoom(ctx, state, t);
  drawHud(ctx, state, t);
  if (state.screen === 'play') {
    drawMessage(ctx, state);
    drawHover(ctx, state, HOTSPOTS);
  }
  drawInventory(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state, t);
  if (state.screen === 'keypad') drawKeypad(ctx, state);
  if (state.screen === 'dial') drawDial(ctx, state, t);
  if (state.screen === 'win') drawEnd(ctx, state, true);
  if (state.screen === 'lose') drawEnd(ctx, state, false);
  if (state.paused) drawPaused(ctx);
  window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the live state, for headless play-tests. Read-only by convention.
window.__game = {
  get state() { return state; },
  interact: (id) => playEvents(interact(state, id)),
  pressKeypad: (d) => playEvents(pressKeypad(state, d)),
  turnDial: (i) => playEvents(turnDial(state, i)),
  start: startGame,
};
