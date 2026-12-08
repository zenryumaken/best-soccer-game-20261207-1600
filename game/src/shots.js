// shots.js — one job: deterministic staged scenes for screenshots (?shot=start|play|goal|end).
// Each shot freezes the match in a readable, representative state. No randomness
// beyond the seeded match, so the same URL always renders the same frame.
import { CONFIG } from './config.js';
import { startKickoff, registerGoal } from './match.js';
import { pitchPoint } from './pitch.js';

export function applyShot(match, shot) {
  if (!shot) return false;
  if (shot === 'start') {
    match.phase = 'title';
    match.homeScore = 0; match.awayScore = 0; match.clockMinutes = 0;
    stageKickoffLineup(match);
    return true;
  }
  if (shot === 'play') {
    startKickoff(match, true);
    match.clockMinutes = 23.68; // 23:41
    match.homeScore = 1; match.awayScore = 0;
    stageMidMatchAction(match);
    return true;
  }
  if (shot === 'goal') {
    startKickoff(match, true);
    match.clockMinutes = 67.2; // 67:12
    match.homeScore = 1; match.awayScore = 1;
    stageGoalMoment(match);
    return true;
  }
  if (shot === 'end') {
    match.clockMinutes = 90;
    match.homeScore = 3; match.awayScore = 1;
    match.phase = 'fulltime';
    match.message = 'RED ROCKETS WIN!';
    stageFinalWhistle(match);
    return true;
  }
  return false;
}

function stageKickoffLineup(match) {
  // Both teams in formation around the centre spot, ball at the centre.
  for (const p of [...match.home, ...match.away]) { p.x = p.homeX; p.y = p.homeY; }
  match.ball.x = 640; match.ball.y = 406;
  match.ball.owner = match.home[3]; match.home[3].hasBall = true;
  match.controlled = match.home[3]; match.home[3].isControlled = true;
}

function stageMidMatchAction(match) {
  // Ball travelling across midfield, players spread, a red attacker chasing it.
  const ball = match.ball;
  ball.owner = null; ball.x = 760; ball.y = 380; ball.z = 0;
  ball.vx = 420; ball.vy = -60;
  const positions = {
    H0: [0.06, 0.50], H1: [0.28, 0.30], H2: [0.34, 0.72], H3: [0.55, 0.44], H4: [0.62, 0.58],
    A0: [0.94, 0.50], A1: [0.68, 0.26], A2: [0.72, 0.74], A3: [0.52, 0.52], A4: [0.44, 0.30],
  };
  for (const p of [...match.home, ...match.away]) {
    const [fx, fy] = positions[p.id];
    const pos = pitchPoint(fx, fy);
    p.x = pos.x; p.y = pos.y; p.hasBall = false;
    p.isControlled = p.id === 'H3';
  }
  match.controlled = match.home[3];
  match.home[3].stamina = 72;
}

function stageGoalMoment(match) {
  // Ball just inside the right-hand net, scorer wheeling away, crowd excited.
  const p = CONFIG.pitch;
  const ball = match.ball;
  ball.owner = null;
  ball.x = p.x + p.w - 4; ball.y = p.y + p.h / 2 - 18; ball.z = 6; ball.vx = 0; ball.vy = 0;
  ball.lastTouch = match.home[4];
  // Register the goal first (sets phase, banner, confetti), then re-place the ball in the net.
  registerGoal(match, 'home');
  ball.x = p.x + p.w - 4; ball.y = p.y + p.h / 2 - 18;
  match.phaseTimer = 0.4;
  for (const pl of [...match.home, ...match.away]) {
    pl.hasBall = false; pl.isControlled = pl.id === 'H4';
  }
  match.controlled = match.home[4];
  match.home[4].x = p.x + p.w - 210; match.home[4].y = p.y + p.h / 2 - 90;
  match.away[0].x = p.x + p.w - 60; match.away[0].y = p.y + p.h / 2 + 60;
  match.home[3].x = 700; match.home[3].y = 300;
}

function stageFinalWhistle(match) {
  for (const p of [...match.home, ...match.away]) { p.x = p.homeX; p.y = p.homeY; p.hasBall = false; p.isControlled = false; }
  match.ball.x = 640; match.ball.y = 406; match.ball.owner = null; match.ball.vx = 0; match.ball.vy = 0;
  match.controlled = match.home[3];
}
