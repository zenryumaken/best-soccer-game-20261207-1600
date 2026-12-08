// pitch.js — one job: pitch geometry and drawing the marked pitch, goals and stands.
import { CONFIG } from './config.js';

export function pitchPoint(fx, fy) {
  const p = CONFIG.pitch;
  return { x: p.x + fx * p.w, y: p.y + fy * p.h };
}

export function goalMouthY() {
  const p = CONFIG.pitch;
  return { top: p.y + p.h / 2 - CONFIG.goalWidth / 2, bottom: p.y + p.h / 2 + CONFIG.goalWidth / 2 };
}

export function drawPitch(ctx, crowd) {
  const p = CONFIG.pitch;
  // Surround / stands background: deep navy so the vivid green pitch pops.
  ctx.fillStyle = '#0b1e3a';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  drawCrowd(ctx, crowd, 6, 62);
  drawCrowd(ctx, crowd, CONFIG.height - 58, CONFIG.height - 6);
  // Pitch: alternating vivid green mowing stripes.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2fbf3f' : '#28a838';
    ctx.fillRect(p.x + (i * p.w) / stripes, p.y, p.w / stripes + 1, p.h);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  // Halfway line + centre circle + spot.
  ctx.beginPath(); ctx.moveTo(p.x + p.w / 2, p.y); ctx.lineTo(p.x + p.w / 2, p.y + p.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 6, 0, Math.PI * 2); ctx.fill();
  // Penalty boxes, six-yard boxes, penalty spots, corner arcs.
  drawBox(ctx, p.x, p.y, 1);
  drawBox(ctx, p.x + p.w, p.y, -1);
  ctx.lineWidth = 3;
  for (const [cx, cy] of [[p.x, p.y], [p.x + p.w, p.y], [p.x, p.y + p.h], [p.x + p.w, p.y + p.h]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
  }
  drawGoals(ctx);
}

function drawBox(ctx, edgeX, topY, dir) {
  const p = CONFIG.pitch;
  const cy = p.y + p.h / 2;
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeRect(Math.min(edgeX, edgeX + dir * 150), cy - 130, 150, 260);
  ctx.strokeRect(Math.min(edgeX, edgeX + dir * 62), cy - 78, 62, 156);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(edgeX + dir * 104, cy, 5, 0, Math.PI * 2); ctx.fill();
}

function drawGoals(ctx) {
  const p = CONFIG.pitch;
  const { top, bottom } = goalMouthY();
  // Left goal (away defends... home attacks right, so left goal is home's own goal)
  drawOneGoal(ctx, p.x - CONFIG.goalDepth, top, bottom, -1);
  drawOneGoal(ctx, p.x + p.w, top, bottom, 1);
}

function drawOneGoal(ctx, x, top, bottom, dir) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.min(x, x + dir * CONFIG.goalDepth), top, CONFIG.goalDepth, bottom - top);
  // Net mesh.
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1;
  for (let y = top + 8; y < bottom; y += 12) {
    ctx.beginPath(); ctx.moveTo(Math.min(x, x + dir * CONFIG.goalDepth), y); ctx.lineTo(Math.max(x, x + dir * CONFIG.goalDepth), y); ctx.stroke();
  }
  for (let gx = Math.min(x, x + dir * CONFIG.goalDepth) + 6; gx < Math.max(x, x + dir * CONFIG.goalDepth); gx += 8) {
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bottom); ctx.stroke();
  }
  ctx.fillStyle = '#e8212e';
  ctx.fillRect(Math.min(x, x + dir * CONFIG.goalDepth), top - 6, CONFIG.goalDepth, 6);
}

function drawCrowd(ctx, crowd, y0, y1) {
  // crowd: [{x, y01, color, excitement}] — y01 is 0..1 within the strip.
  for (const fan of crowd) {
    const y = y0 + fan.y01 * (y1 - y0);
    const jump = fan.excited > 0 ? Math.sin(fan.phase) * fan.excited * 6 : 0;
    ctx.fillStyle = fan.color;
    ctx.beginPath(); ctx.arc(fan.x, y - jump, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(fan.x - 5, y + 5 - jump, 10, 3);
  }
}

export function makeCrowd(random) {
  const crowd = [];
  const { CROWD_COLORS } = { CROWD_COLORS: ['#ff5a5a', '#ffd23f', '#4fc3f7', '#ff8fd1', '#ffffff', '#9dff57', '#ff9f1c'] };
  for (let i = 0; i < 520; i++) {
    crowd.push({
      x: 8 + random() * (CONFIG.width - 16),
      y01: random(),
      color: CROWD_COLORS[Math.floor(random() * CROWD_COLORS.length)],
      phase: random() * Math.PI * 2,
      excited: 0,
    });
  }
  return crowd;
}
