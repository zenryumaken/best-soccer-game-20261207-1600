// players.js — one job: players, their movement, stamina, passing and shooting.
import { CONFIG, HOME_FORMATION, AWAY_FORMATION, HOME_NAMES, AWAY_NAMES, HOME_NUMBERS, AWAY_NUMBERS } from './config.js';
import { pitchPoint } from './pitch.js';

export function createTeam(isHome) {
  const formation = isHome ? HOME_FORMATION : AWAY_FORMATION;
  const names = isHome ? HOME_NAMES : AWAY_NAMES;
  const numbers = isHome ? HOME_NUMBERS : AWAY_NUMBERS;
  return formation.map((f, i) => {
    const pos = pitchPoint(f.x, f.y);
    return {
      id: (isHome ? 'H' : 'A') + i, isHome, index: i, name: names[i], number: numbers[i],
      x: pos.x, y: pos.y, homeX: pos.x, homeY: pos.y,
      vx: 0, vy: 0, speed: i === 0 ? 165 : 205,
      stamina: 100, facing: isHome ? 0 : Math.PI, hasBall: false, isControlled: false,
    };
  });
}

export function resetPositions(home, away) {
  for (const team of [home, away]) {
    for (const p of team) { p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0; p.hasBall = false; }
  }
}

export function drainStamina(player, sprinting, dt) {
  if (sprinting && player.stamina > 0) {
    player.stamina = Math.max(0, player.stamina - CONFIG.staminaDrainPerSecond * dt);
  } else {
    player.stamina = Math.min(100, player.stamina + CONFIG.staminaRegenPerSecond * dt);
  }
}

export function effectiveSpeed(player, sprinting) {
  const tired = player.stamina < 25 ? 0.72 : player.stamina < 55 ? 0.88 : 1;
  return player.speed * tired * (sprinting && player.stamina > 1 ? CONFIG.sprintMultiplier : 1);
}

export function movePlayerToward(player, tx, ty, dt, sprinting) {
  const dx = tx - player.x, dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) { player.vx = 0; player.vy = 0; return; }
  const sp = effectiveSpeed(player, sprinting);
  const step = Math.min(dist, sp * dt);
  player.vx = (dx / dist) * sp; player.vy = (dy / dist) * sp;
  player.x += (dx / dist) * step; player.y += (dy / dist) * step;
  player.facing = Math.atan2(dy, dx);
  clampToPitch(player);
}

export function clampToPitch(player) {
  const p = CONFIG.pitch;
  player.x = Math.max(p.x + 14, Math.min(p.x + p.w - 14, player.x));
  player.y = Math.max(p.y + 14, Math.min(p.y + p.h - 14, player.y));
}

export function nearestToBall(team, ball) {
  let best = null, bestD = Infinity;
  for (const p of team) {
    if (p.index === 0) continue; // goalkeeper is not the outfield chaser
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best || team[1];
}

export function passBall(passer, teammates, ball) {
  // Pick the teammate most ahead in the passer's facing direction.
  let best = null, bestScore = -Infinity;
  for (const mate of teammates) {
    if (mate === passer || mate.index === 0) continue;
    const dx = mate.x - passer.x, dy = mate.y - passer.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 30) continue;
    const align = (dx * Math.cos(passer.facing) + dy * Math.sin(passer.facing)) / dist;
    const score = align * 2 - dist / 600;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return false;
  passer.stamina = Math.max(0, passer.stamina - CONFIG.staminaPassCost);
  const dx = best.x - passer.x, dy = best.y - passer.y;
  const dist = Math.hypot(dx, dy);
  ball.vx = (dx / dist) * CONFIG.passSpeed;
  ball.vy = (dy / dist) * CONFIG.passSpeed;
  ball.z = 0; ball.vz = 0;
  ball.owner = null; ball.lastTouch = passer;
  passer.hasBall = false;
  return true;
}

export function shootAtGoal(shooter, ball, targetGoalX) {
  const p = CONFIG.pitch;
  const cy = p.y + p.h / 2;
  // Aim at the far corner from the shooter: the keeper mirrors the ball
  // carrier (it tracks the ball's line), so the corner on the shooter's own
  // side is the one the keeper already covers — the far corner is the open one.
  const aimY = cy + (shooter.y < cy ? 52 : -52);
  const dx = targetGoalX - shooter.x, dy = aimY - shooter.y;
  const dist = Math.hypot(dx, dy);
  shooter.stamina = Math.max(0, shooter.stamina - CONFIG.staminaShootCost);
  ball.vx = (dx / dist) * CONFIG.shotSpeed;
  ball.vy = (dy / dist) * CONFIG.shotSpeed;
  ball.z = 2; ball.vz = 260; // shots rise, then dip
  ball.owner = null; ball.lastTouch = shooter;
  shooter.hasBall = false;
  shooter.facing = Math.atan2(dy, dx);
  return true;
}

export function pressOpponent(defender, ball, dt) {
  // Close down the ball carrier, but keep a little shape: do not all pile in.
  const d = Math.hypot(defender.x - ball.x, defender.y - ball.y);
  if (d < 260) movePlayerToward(defender, ball.x, ball.y, dt, false);
  else movePlayerToward(defender, defender.homeX + (ball.x - 640) * 0.18, defender.homeY + (ball.y - 400) * 0.18, dt, false);
}

export function holdShape(player, ball, dt) {
  // Teammates without the ball drift to a spot between their home spot and the ball.
  const tx = player.homeX + (ball.x - player.homeX) * 0.22;
  const ty = player.homeY + (ball.y - player.homeY) * 0.22;
  movePlayerToward(player, tx, ty, dt, false);
}

export function guardGoal(keeper, ball, dt) {
  const p = CONFIG.pitch;
  const goalX = keeper.isHome ? p.x + 8 : p.x + p.w - 8;
  const cy = p.y + p.h / 2;
  const speed = Math.hypot(ball.vx, ball.vy);
  // A shot is coming at this keeper's goal: a free ball, fast, travelling
  // goalwards. The keeper reacts to the ball it can see — it chases the
  // ball's current line, it does not know where the shot will end up — so a
  // hard, well-placed shot beats it, while a shot from distance gives it
  // time to get across and make the save.
  const towardGoal = keeper.isHome ? ball.vx < -50 : ball.vx > 50;
  if (ball.owner === null && towardGoal && speed > 300) {
    const timeToLine = Math.abs((goalX - ball.x) / ball.vx);
    const crossY = ball.y + ball.vy * timeToLine;
    if (Math.abs(crossY - cy) < 90) {
      diveToward(keeper, goalX, ball.y, dt);
      // The save: the ball reaches the keeper's gloves while still low enough
      // to count as a goal. One decisive parry, back up the pitch — and because
      // the ball is now travelling away from the goal, this cannot re-trigger.
      const d = Math.hypot(ball.x - keeper.x, ball.y - keeper.y);
      if (d < CONFIG.playerRadius + CONFIG.ballRadius && ball.z < 60) {
        const out = keeper.isHome ? 1 : -1;
        ball.vx = out * (320 + speed * 0.35);
        ball.vy = (ball.y < cy ? -140 : 140) + ball.vy * 0.2;
        ball.vz = 150;
        ball.lastTouch = keeper;
      }
      return;
    }
  }
  // No shot on target: shuffle along the line, tracking the ball.
  const targetY = cy + Math.max(-78, Math.min(78, (ball.y - cy) * 0.6));
  movePlayerToward(keeper, goalX, targetY, dt, false);
}

// A dive burst: far faster than the keeper's normal shuffle, so the keeper
// can chase a shot's line — but only as fast as the ball lets it.
function diveToward(keeper, tx, ty, dt) {
  const dx = tx - keeper.x, dy = ty - keeper.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) { keeper.vx = 0; keeper.vy = 0; return; }
  const sp = 240;
  const step = Math.min(dist, sp * dt);
  keeper.vx = (dx / dist) * sp; keeper.vy = (dy / dist) * sp;
  keeper.x += (dx / dist) * step; keeper.y += (dy / dist) * step;
  keeper.facing = Math.atan2(dy, dx);
  clampToPitch(keeper);
}
