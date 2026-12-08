// ball.js — one job: the ball — rolling, bouncing, rising shots, and goal detection.
import { CONFIG } from './config.js';
import { goalMouthY } from './pitch.js';

export function createBall() {
  const p = CONFIG.pitch;
  return { x: p.x + p.w / 2, y: p.y + p.h / 2, z: 0, vz: 0, vx: 0, vy: 0, owner: null, lastTouch: null, spin: 0 };
}

export function updateBall(ball, dt) {
  if (ball.owner) {
    // Dribble: ball stays just ahead of its owner.
    ball.x = ball.owner.x + Math.cos(ball.owner.facing) * 26;
    ball.y = ball.owner.y + Math.sin(ball.owner.facing) * 26;
    ball.z = 0; ball.vx = 0; ball.vy = 0;
    return null;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;
  // Height: shots rise and dip back down under gravity.
  if (ball.z > 0 || ball.vz !== 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 620 * dt;
    if (ball.z <= 0) { ball.z = 0; ball.vz = 0; }
  }
  // Friction on the grass.
  const friction = ball.z > 4 ? 0.995 : 0.94;
  const f = Math.pow(friction, dt * 60);
  ball.vx *= f; ball.vy *= f;
  if (Math.hypot(ball.vx, ball.vy) < 8) { ball.vx = 0; ball.vy = 0; }
  const p = CONFIG.pitch;
  // Bounce off the top and bottom touchlines.
  if (ball.y < p.y + 8) { ball.y = p.y + 8; ball.vy = Math.abs(ball.vy) * 0.55; }
  if (ball.y > p.y + p.h - 8) { ball.y = p.y + p.h - 8; ball.vy = -Math.abs(ball.vy) * 0.55; }
  // Goals and end walls.
  const { top, bottom } = goalMouthY();
  const inMouth = ball.y > top && ball.y < bottom;
  if (ball.x < p.x - 6) {
    if (inMouth && ball.z < 60) return 'away'; // ball crossed home's line: away scores
    ball.x = p.x - 6; ball.vx = Math.abs(ball.vx) * 0.5;
  }
  if (ball.x > p.x + p.w + 6) {
    if (inMouth && ball.z < 60) return 'home';
    ball.x = p.x + p.w + 6; ball.vx = -Math.abs(ball.vx) * 0.5;
  }
  return null;
}

export function tryTakePossession(ball, players) {
  if (ball.owner || Math.hypot(ball.vx, ball.vy) > 620) return;
  for (const p of players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < CONFIG.playerRadius + CONFIG.ballRadius - 2 && ball.z < 26) {
      ball.owner = p; p.hasBall = true; ball.lastTouch = p;
      return;
    }
  }
}

export function drawBall(ctx, ball) {
  const shadowScale = 1 - Math.min(0.5, ball.z / 120);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 8, 11 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2); ctx.fill();
  const y = ball.y - ball.z * 0.45;
  const r = CONFIG.ballRadius;
  // Big white ball with black pentagons — reads at speed.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ball.x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#111111'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#111111';
  ctx.beginPath(); ctx.arc(ball.x, y, 4, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + (i * Math.PI * 2) / 5;
    ctx.beginPath(); ctx.arc(ball.x + Math.cos(a) * 8, y + Math.sin(a) * 8, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // Motion trail when travelling fast.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 260) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ball.x, y); ctx.lineTo(ball.x - (ball.vx / speed) * 34, y - (ball.vy / speed) * 34); ctx.stroke();
  }
}
