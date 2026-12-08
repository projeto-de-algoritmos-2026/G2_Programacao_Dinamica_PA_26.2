/**
 * Efeitos sonoros sintéticos via Web Audio API (zero dependências externas).
 */

let audioCtx = null;
let muted = false;

function getCtx() {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(value) {
  muted = Boolean(value);
}

function playTone(freq, duration = 0.09, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(520, 0.06, 'triangle', 0.06);
}

export function playEquip(equipped = true) {
  if (equipped) {
    playTone(440, 0.07, 'triangle', 0.07, 0);
    playTone(660, 0.09, 'triangle', 0.07, 0.05);
  } else {
    playTone(360, 0.07, 'sine', 0.05, 0);
  }
}

export function playError() {
  playTone(180, 0.12, 'sawtooth', 0.06, 0);
  playTone(140, 0.14, 'sawtooth', 0.05, 0.08);
}

export function playAttack(isPerfect = false) {
  if (isPerfect) {
    playTone(523.25, 0.09, 'triangle', 0.08, 0);
    playTone(659.25, 0.09, 'triangle', 0.08, 0.07);
    playTone(783.99, 0.14, 'triangle', 0.09, 0.14);
    playTone(1046.5, 0.22, 'sine', 0.09, 0.21);
  } else {
    playTone(320, 0.08, 'sawtooth', 0.06, 0);
    playTone(480, 0.12, 'triangle', 0.07, 0.06);
  }
}

export function playHit() {
  playTone(150, 0.14, 'sawtooth', 0.07, 0);
  playTone(110, 0.16, 'square', 0.05, 0.07);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.18, 'triangle', 0.09, idx * 0.1);
  });
}

export function playDefeat() {
  const notes = [392, 349.23, 311.13, 261.63];
  notes.forEach((n, idx) => {
    playTone(n, 0.2, 'sawtooth', 0.06, idx * 0.12);
  });
}
