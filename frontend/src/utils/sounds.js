// Lightweight synthesized sound effects — no audio files needed.
// Uses the Web Audio API to generate short tones/chords on demand.

let ctx = null;
function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startTime, duration, type = 'sine', gainPeak = 0.18) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

const MUTE_KEY = 'quizforge-muted';

let muted = false;
try {
  muted = window.localStorage?.getItem(MUTE_KEY) === '1';
} catch (e) { /* noop */ }

export function setMuted(val) {
  muted = val;
  try { window.localStorage?.setItem(MUTE_KEY, val ? '1' : '0'); } catch (e) { /* noop */ }
}
export function isMuted() { return muted; }

export const sounds = {
  correct() {
    if (muted) return;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;
    tone(523.25, t, 0.12, 'sine', 0.15);       // C5
    tone(783.99, t + 0.08, 0.18, 'sine', 0.15); // G5
  },
  wrong() {
    if (muted) return;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;
    tone(196, t, 0.22, 'sawtooth', 0.1);
  },
  click() {
    if (muted) return;
    const c = getCtx(); if (!c) return;
    tone(600, c.currentTime, 0.05, 'square', 0.06);
  },
  streak() {
    if (muted) return;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.07, 0.15, 'sine', 0.13));
  },
  complete() {
    if (muted) return;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.09, 0.3, 'sine', 0.14));
  },
  tick() {
    if (muted) return;
    const c = getCtx(); if (!c) return;
    tone(880, c.currentTime, 0.04, 'square', 0.04);
  },
};
