// config.js — one job: every tunable number and name for Rocket League-style 5-a-side soccer.
// Bright, high-contrast palette chosen so the game reads at a glance in a small screenshot.
export const CONFIG = {
  width: 1280,
  height: 800,
  pitch: { x: 60, y: 96, w: 1160, h: 620 },
  goalWidth: 170,
  goalDepth: 26,
  matchMinutes: 90,
  // 90 simulated minutes in 180 real seconds: 0.5 sim-minutes per second.
  clockRate: 0.5,
  playerRadius: 17,
  ballRadius: 11,
  maxBallSpeed: 780,
  passSpeed: 520,
  shotSpeed: 880,
  sprintMultiplier: 1.55,
  staminaDrainPerSecond: 26,
  staminaRegenPerSecond: 11,
  staminaShootCost: 8,
  staminaPassCost: 3,
};

export const HOME_TEAM = {
  name: 'RED ROCKETS', short: 'RED', kit: '#e8212e', kitDark: '#9c0e18',
  trim: '#ffffff', skin: '#f2c79b', number: '#ffffff',
};
export const AWAY_TEAM = {
  name: 'BLUE SHARKS', short: 'BLU', kit: '#1668f2', kitDark: '#0b3d9e',
  trim: '#ffe135', skin: '#8d5a2b', number: '#ffffff',
};

export const HOME_NAMES = ['Rex', 'Milo', 'Ash', 'Kai', 'Leo'];
export const AWAY_NAMES = ['Finn', 'Max', 'Omar', 'Jay', 'Sam'];
export const HOME_NUMBERS = [1, 7, 9, 4, 10];
export const AWAY_NUMBERS = [1, 8, 11, 5, 3];

// 5-a-side formations, in pitch fractions (0..1 across, 0..1 down). Home attacks right.
export const HOME_FORMATION = [
  { x: 0.06, y: 0.50 }, // GK
  { x: 0.30, y: 0.22 },
  { x: 0.30, y: 0.78 },
  { x: 0.52, y: 0.38 },
  { x: 0.52, y: 0.62 },
];
export const AWAY_FORMATION = [
  { x: 0.94, y: 0.50 },
  { x: 0.70, y: 0.22 },
  { x: 0.70, y: 0.78 },
  { x: 0.48, y: 0.38 },
  { x: 0.48, y: 0.62 },
];

export const CROWD_COLORS = ['#ff5a5a', '#ffd23f', '#4fc3f7', '#ff8fd1', '#ffffff', '#9dff57', '#ff9f1c'];
