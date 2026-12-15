// audio.js — tiny WebAudio synth: chimes for finds, a soft thud for
// mistakes, a shimmer for hints. No audio files, starts on first input.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
  if (muted || !ensure()) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.05);
}

export function sfxFind(streak = 0) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.22); tone(base * 1.5, 0.07, 0.3); tone(base * 2, 0.14, 0.36, 'sine', 0.1);
}
export function sfxMiss() { tone(160, 0, 0.2, 'triangle', 0.14); tone(118, 0.05, 0.24, 'triangle', 0.12); }
export function sfxHint() { tone(1180, 0, 0.3, 'sine', 0.08); tone(1560, 0.1, 0.36, 'sine', 0.07); }
export function sfxTick() { tone(980, 0, 0.06, 'square', 0.035); }
export function sfxWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.5, 'sine', 0.14));
}
export function sfxLose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.42, 'triangle', 0.12)); }
export function sfxClick() { tone(740, 0, 0.07, 'sine', 0.07); }
