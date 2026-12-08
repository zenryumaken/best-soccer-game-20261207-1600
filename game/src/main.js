// main.js — one job: wire everything together — the fixed-timestep game loop,
// player control, AI teammates and opponents, and the staged screenshot mode.
import { CONFIG } from './config.js';
import { createSeededRandom, parseSeedFromUrl, parseShotFromUrl } from './random.js';
import { createMatch, startKickoff, registerGoal, updateMatchClock, updateCelebration } from './match.js';
import { updateBall, tryTakePossession } from './ball.js';
import { nearestToBall, passBall, shootAtGoal, pressOpponent, holdShape, guardGoal, movePlayerToward, drainStamina } from './players.js';
import { createInput, attachInput, consumeActions, moveDirection } from './input.js';
import { createAudio, enableAudio, playKickSound, playPassSound, playShootSound, playWhistleSound, playGoalSound } from './audio.js';
import { renderGame } from './render.js';
import { makeCrowd } from './pitch.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const seed = parseSeedFromUrl(window.location.search);
const shot = parseShotFromUrl(window.location.search);
const random = createSeededRandom(seed);
const match = createMatch(seed);
const crowd = makeCrowd(random);
const input = createInput();
const audio = createAudio();
attachInput(input, canvas);

let isStagedShot = applyShot(match, shot);
// Staged shots are frozen tableaus: do not advance the clock or the ball.
let lastFrame = 0;
let accumulator = 0;
const STEP = 1 / 60;

function setControlledPlayer() {
  const ball = match.ball;
  const carrierTeam = ball.owner ? (ball.owner.isHome ? match.home : match.away) : null;
  let next = null;
  if (ball.owner && ball.owner.isHome) next = ball.owner;
  else if (ball.owner && !ball.owner.isHome) next = nearestToBall(match.home, ball);
  else next = nearestToBall(match.home, ball);
  for (const p of match.home) p.isControlled = p === next;
  match.controlled = next;
}

function updateAI(dt) {
  // Home teammates (not controlled) hold shape; away team presses and chases.
  for (const p of match.home) {
    if (p.index === 0) { guardGoal(p, match.ball, dt); continue; }
    if (p === match.controlled) continue;
    if (match.ball.owner === p) continue;
    holdShape(p, match.ball, dt);
  }
  for (const p of match.away) {
    if (p.index === 0) { guardGoal(p, match.ball, dt); continue; }
    if (match.ball.owner && !match.ball.owner.isHome) {
      // Away has the ball: carrier dribbles toward the home goal, others support.
      if (p === match.ball.owner) {
        const targetX = CONFIG.pitch.x + 40;
        movePlayerToward(p, targetX, p.y + (406 - p.y) * 0.1, dt, false);
        if (Math.hypot(p.x - CONFIG.pitch.x, p.y - 406) < 320 && random() < dt * 0.9) {
          shootAtGoal(p, match.ball, CONFIG.pitch.x);
          playShootSound(audio);
        }
      } else holdShape(p, match.ball, dt);
    } else {
      // Away defends: nearest presses, the rest hold shape.
      const chaser = nearestToBall(match.away, match.ball);
      if (p === chaser) pressOpponent(p, match.ball, dt);
      else holdShape(p, match.ball, dt);
    }
  }
  // Away carrier occasionally passes instead of dribbling forever.
  const awayCarrier = match.ball.owner && !match.ball.owner.isHome ? match.ball.owner : null;
  if (awayCarrier && random() < dt * 0.25) passBall(awayCarrier, match.away, match.ball);
}

function stepGame(dt) {
  match.frame++;
  consumeActions(input);
  if (match.phase === 'title' || match.phase === 'fulltime') {
    if (input.confirmPressed) {
      enableAudio(audio);
      playWhistleSound(audio);
      match.homeScore = 0; match.awayScore = 0; match.clockMinutes = 0;
      startKickoff(match, true);
      setControlledPlayer();
    }
    updateCelebration(match, dt);
    return;
  }
  if (match.phase === 'goal') {
    updateCelebration(match, dt);
    if (match.phase === 'playing') setControlledPlayer();
    return;
  }
  // Playing.
  enableAudioOnFirstInput();
  updateMatchClock(match, dt);
  if (match.phase === 'fulltime') { playWhistleSound(audio); return; }
  setControlledPlayer();
  const controlled = match.controlled;
  const dir = moveDirection(input);
  if (controlled) {
    drainStamina(controlled, input.sprint, dt);
    if (dir) {
      const speed = controlled.speed * (input.sprint && controlled.stamina > 1 ? CONFIG.sprintMultiplier : 1);
      controlled.x += dir.x * speed * dt;
      controlled.y += dir.y * speed * dt;
      controlled.facing = Math.atan2(dir.y, dir.x);
      controlled.x = Math.max(CONFIG.pitch.x + 14, Math.min(CONFIG.pitch.x + CONFIG.pitch.w - 14, controlled.x));
      controlled.y = Math.max(CONFIG.pitch.y + 14, Math.min(CONFIG.pitch.y + CONFIG.pitch.h - 14, controlled.y));
    } else if (input.mouseTarget) {
      movePlayerToward(controlled, input.mouseTarget.x, input.mouseTarget.y, dt, input.sprint);
      if (Math.hypot(controlled.x - input.mouseTarget.x, controlled.y - input.mouseTarget.y) < 12) input.mouseTarget = null;
    }
    if (input.passPressed && match.ball.owner === controlled) {
      if (passBall(controlled, match.home, match.ball)) playPassSound(audio);
    }
    if (input.shootPressed && match.ball.owner === controlled) {
      shootAtGoal(controlled, match.ball, CONFIG.pitch.x + CONFIG.pitch.w);
      playShootSound(audio);
    }
  }
  updateAI(dt);
  const goal = updateBall(match.ball, dt);
  if (goal) {
    playGoalSound(audio);
    registerGoal(match, goal);
    return;
  }
  tryTakePossession(match.ball, [...match.home, ...match.away]);
  // Ball carrier is tackled if an opponent gets very close.
  if (match.ball.owner) {
    const opponents = match.ball.owner.isHome ? match.away : match.home;
    for (const opp of opponents) {
      if (opp.index !== 0 && Math.hypot(opp.x - match.ball.x, opp.y - match.ball.y) < 20 && random() < dt * 1.2) {
        match.ball.owner.hasBall = false;
        match.ball.owner = opp; opp.hasBall = true; match.ball.lastTouch = opp;
        playKickSound(audio);
        break;
      }
    }
  }
  updateCelebration(match, dt);
}

let audioUnlocked = false;
function enableAudioOnFirstInput() {
  if (!audioUnlocked && (input.up || input.down || input.left || input.right || input.passPressed || input.shootPressed)) {
    audioUnlocked = true; enableAudio(audio);
  }
}

function animateCrowd() {
  // Crowd excitement is driven by the match frame counter, never by wall-clock time.
  for (const fan of crowd) {
    fan.phase += 0.05;
    fan.excited = match.crowdExcitement;
  }
}

function frame(timestamp) {
  requestAnimationFrame(frame);
  if (isStagedShot) {
    // Frozen tableau, but let the crowd wave and confetti settle one deterministic step per frame.
    // Enter on the full-time tableau restarts a real match.
    consumeActions(input);
    if (input.confirmPressed && match.phase === 'fulltime') {
      isStagedShot = false;
      match.homeScore = 0; match.awayScore = 0; match.clockMinutes = 0;
      startKickoff(match, true);
      setControlledPlayer();
      lastFrame = timestamp;
    }
    match.frame++;
    animateCrowd();
    if (match.phase === 'goal' && match.confetti.length) {
      for (const c of match.confetti) { c.y += c.vy / 60; c.x += c.vx / 60; c.rot += c.vr / 60; }
    }
    renderGame(ctx, match, crowd);
    updateStatusLine();
    return;
  }
  if (!lastFrame) lastFrame = timestamp;
  let elapsed = Math.min(0.1, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;
  accumulator += elapsed;
  while (accumulator >= STEP) { stepGame(STEP); accumulator -= STEP; }
  animateCrowd();
  renderGame(ctx, match, crowd);
  updateStatusLine();
}

function updateStatusLine() {
  const status = document.getElementById('status');
  if (!status) return;
  const text = match.phase === 'title' ? 'Rocket Soccer. Press Enter to kick off. Red Rockets versus Blue Sharks.'
    : match.phase === 'fulltime' ? `Full time. Red Rockets ${match.homeScore}, Blue Sharks ${match.awayScore}. Press Enter to play again.`
    : match.phase === 'goal' ? 'Goal!'
    : `Red Rockets ${match.homeScore}, Blue Sharks ${match.awayScore}.`;
  if (status.textContent !== text) status.textContent = text;
}

requestAnimationFrame(frame);
