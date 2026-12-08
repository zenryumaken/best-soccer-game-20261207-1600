// random.js — one job: deterministic seeded randomness. No Date.now, no Math.random
// in game logic, so two runs with the same seed play identically.
export function createSeededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function nextRandom() {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseSeedFromUrl(search) {
  const params = new URLSearchParams(search || '');
  const raw = Number.parseInt(params.get('seed') || '1', 10);
  return Number.isFinite(raw) ? raw : 1;
}

export function parseShotFromUrl(search) {
  const params = new URLSearchParams(search || '');
  const shot = params.get('shot') || '';
  return ['start', 'play', 'goal', 'end'].includes(shot) ? shot : '';
}
