// Procedural Web Audio sounds for The Tidal Archive: no audio files, no network.
// Every cue is a short oscillator or filtered-noise envelope, started only after
// the player's first interaction so the browser autoplay policy is respected.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slide = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function noise(dur, gain = 0.08, when = 0, freq = 900) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.06, 'triangle', 0.06); },
    pickup() { tone(523, 0.12, 'sine', 0.12); tone(784, 0.16, 'sine', 0.12, 0.07); },
    denied() { tone(160, 0.18, 'square', 0.05, 0, -60); },
    beep(n) { tone(440 + n * 40, 0.09, 'sine', 0.1); },
    dialTurn() { noise(0.07, 0.1, 0, 1400); tone(220, 0.06, 'triangle', 0.05); },
    clunk() { noise(0.16, 0.16, 0, 300); tone(90, 0.22, 'sine', 0.16, 0, -30); },
    unlock() {
      tone(392, 0.14, 'triangle', 0.12);
      tone(587, 0.16, 'triangle', 0.12, 0.1);
      tone(880, 0.28, 'sine', 0.14, 0.2);
      noise(0.12, 0.08, 0.05, 2000);
    },
    bell() {
      tone(1046, 0.9, 'sine', 0.1);
      tone(1568, 0.6, 'sine', 0.05);
      tone(784, 1.1, 'sine', 0.08, 0.35);
    },
    splash() { noise(0.5, 0.1, 0, 600); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, i * 0.14));
      noise(0.8, 0.05, 0.2, 500);
    },
    lose() { tone(330, 0.7, 'sine', 0.12, 0, -180); noise(0.9, 0.12, 0, 400); },
  };
}
