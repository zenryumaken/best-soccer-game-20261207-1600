// audio.js — one job: tiny synthesized sounds (WebAudio, no files, no network).
// All sounds are short oscillator blips created on demand; muted by default until
// the player presses a key, so autoplay rules never block the game.
export function createAudio() {
  return { ctx: null, muted: false, enabled: false };
}

function ensureContext(audio) {
  if (!audio.ctx) {
    try { audio.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function blip(audio, freq, duration, type, volume, slideTo) {
  if (audio.muted || !audio.enabled) return;
  const ctx = ensureContext(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + duration);
}

export function enableAudio(audio) { audio.enabled = true; ensureContext(audio); }
export function playKickSound(audio) { blip(audio, 180, 0.09, 'triangle', 0.25, 90); }
export function playPassSound(audio) { blip(audio, 420, 0.07, 'sine', 0.18, 620); }
export function playShootSound(audio) { blip(audio, 140, 0.16, 'sawtooth', 0.20, 420); }
export function playWhistleSound(audio) { blip(audio, 2200, 0.35, 'square', 0.10, 2400); }
export function playGoalSound(audio) {
  blip(audio, 523, 0.18, 'sine', 0.28);
  setTimeout(() => blip(audio, 659, 0.18, 'sine', 0.28), 140);
  setTimeout(() => blip(audio, 784, 0.35, 'sine', 0.30), 280);
}
