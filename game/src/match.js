// match.js — one job: match state — clock, score, kickoff, goals, full time.
import { CONFIG } from './config.js';
import { createBall } from './ball.js';
import { createTeam, resetPositions } from './players.js';

export function createMatch(seed) {
  return {
    seed,
    phase: 'title', // title | playing | goal | fulltime
    homeScore: 0, awayScore: 0,
    clockMinutes: 0,
    phaseTimer: 0,
    goalScorer: null,
    goalTeam: null,
    message: '',
    home: createTeam(true),
    away: createTeam(false),
    ball: createBall(),
    controlled: null,
    confetti: [],
    crowdExcitement: 0,
    frame: 0,
  };
}

export function startKickoff(match, kickoffTeamIsHome) {
  resetPositions(match.home, match.away);
  match.ball = createBall();
  const team = kickoffTeamIsHome ? match.home : match.away;
  const striker = team[3];
  match.ball.owner = striker; striker.hasBall = true;
  match.ball.x = striker.x; match.ball.y = striker.y;
  match.phase = 'playing';
  match.phaseTimer = 0;
  match.goalScorer = null; match.goalTeam = null;
  match.message = kickoffTeamIsHome ? 'RED ROCKETS kick off!' : 'BLUE SHARKS kick off!';
}

export function registerGoal(match, scoringTeam) {
  if (scoringTeam === 'home') match.homeScore++;
  else match.awayScore++;
  match.goalTeam = scoringTeam;
  match.goalScorer = match.ball.lastTouch;
  match.phase = 'goal';
  match.phaseTimer = 0;
  match.crowdExcitement = 1;
  match.message = 'GOAL!';
  match.confetti = makeConfetti(match.seed + match.homeScore * 7 + match.awayScore * 13);
  // Clear possession so the ball stops dead in the net.
  if (match.ball.owner) match.ball.owner.hasBall = false;
  match.ball.owner = null;
  match.ball.vx = 0; match.ball.vy = 0;
}

export function updateMatchClock(match, dt) {
  if (match.phase !== 'playing') return;
  match.clockMinutes += CONFIG.clockRate * dt;
  if (match.clockMinutes >= CONFIG.matchMinutes) {
    match.clockMinutes = CONFIG.matchMinutes;
    match.phase = 'fulltime';
    match.phaseTimer = 0;
    match.message = match.homeScore === match.awayScore ? 'DRAW!' : match.homeScore > match.awayScore ? 'RED ROCKETS WIN!' : 'BLUE SHARKS WIN!';
  }
}

export function formatClock(minutes) {
  const total = Math.floor(minutes);
  const mm = String(Math.floor(total)).padStart(2, '0');
  const ss = String(Math.floor((minutes - total) * 60)).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function scoreLine(match) {
  return `${match.homeScore} - ${match.awayScore}`;
}

export function updateCelebration(match, dt) {
  if (match.phase === 'goal') {
    match.phaseTimer += dt;
    match.crowdExcitement = Math.max(0, 1 - match.phaseTimer / 3);
    for (const c of match.confetti) {
      c.y += c.vy * dt; c.x += c.vx * dt; c.rot += c.vr * dt;
    }
    if (match.phaseTimer > 2.6) startKickoff(match, match.goalTeam !== 'home');
  } else if (match.phase === 'fulltime') {
    match.phaseTimer += dt;
  } else {
    match.crowdExcitement = Math.max(0, match.crowdExcitement - dt * 0.25);
  }
}

function makeConfetti(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const colors = ['#ffd23f', '#ff5a5a', '#4fc3f7', '#9dff57', '#ff8fd1', '#ffffff'];
  const pieces = [];
  for (let i = 0; i < 140; i++) {
    pieces.push({
      x: 340 + rnd() * 600, y: 90 + rnd() * 120,
      vx: (rnd() - 0.5) * 90, vy: 60 + rnd() * 140,
      rot: rnd() * Math.PI * 2, vr: (rnd() - 0.5) * 8,
      color: colors[Math.floor(rnd() * colors.length)], size: 5 + rnd() * 6,
    });
  }
  return pieces;
}
