// render.js — one job: drawing everything — players, scoreboard, HUD, banners.
import { CONFIG, HOME_TEAM, AWAY_TEAM } from './config.js';
import { drawPitch } from './pitch.js';
import { drawBall } from './ball.js';
import { formatClock } from './match.js';

export function drawPlayer(ctx, player, team) {
  // Shadow, then a big readable kit circle with a large number.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(player.x, player.y + 14, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.kit;
  ctx.beginPath(); ctx.arc(player.x, player.y, CONFIG.playerRadius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = team.trim; ctx.lineWidth = 3; ctx.stroke();
  // Head.
  ctx.fillStyle = team.skin;
  ctx.beginPath(); ctx.arc(player.x, player.y - 4, 7, 0, Math.PI * 2); ctx.fill();
  // Big shirt number.
  ctx.fillStyle = team.number;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + 7);
  // Controlled-player ring + name tag.
  if (player.isControlled) {
    ctx.strokeStyle = '#ffe135'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(player.x, player.y, CONFIG.playerRadius + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe135';
    ctx.beginPath(); ctx.moveTo(player.x, player.y - 30); ctx.lineTo(player.x - 6, player.y - 40); ctx.lineTo(player.x + 6, player.y - 40); ctx.closePath(); ctx.fill();
  }
  if (player.index === 0) {
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px Arial, sans-serif';
    ctx.fillText('GK', player.x, player.y - 26);
  }
}

export function drawScoreboard(ctx, match) {
  const w = 420, h = 64, x = (CONFIG.width - w) / 2, y = 8;
  ctx.fillStyle = 'rgba(5,10,25,0.92)';
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#ffe135'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText(`RED  ${match.homeScore}  —  ${match.awayScore}  BLU`, CONFIG.width / 2, y + 22);
  ctx.fillStyle = '#ffe135'; ctx.font = 'bold 20px Arial, sans-serif';
  const clockText = match.phase === 'fulltime' ? 'FULL TIME' : formatClock(match.clockMinutes);
  ctx.fillText(`⏱ ${clockText}`, CONFIG.width / 2, y + 48);
  // Team colour chips.
  ctx.fillStyle = HOME_TEAM.kit; ctx.fillRect(x + 14, y + 14, 22, 12);
  ctx.fillStyle = AWAY_TEAM.kit; ctx.fillRect(x + w - 36, y + 14, 22, 12);
}

export function drawStaminaBar(ctx, player) {
  if (!player) return;
  const w = 220, h = 16, x = 16, y = 34;
  ctx.fillStyle = 'rgba(5,10,25,0.85)'; roundRect(ctx, x - 8, y - 22, w + 16, 38, 10); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`YOU: ${player.name}  #${player.number}   STAMINA`, x, y - 12);
  ctx.fillStyle = '#222'; ctx.fillRect(x, y, w, h);
  const pct = player.stamina / 100;
  ctx.fillStyle = pct < 25 ? '#ff3b30' : pct < 55 ? '#ffcc00' : '#37d67a';
  ctx.fillRect(x, y, w * pct, h);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffffff'; ctx.font = '12px Arial, sans-serif';
  }

export function drawGoalBanner(ctx, match) {
  const cx = CONFIG.width / 2, cy = 300;
  ctx.fillStyle = 'rgba(255,210,53,0.96)';
  roundRect(ctx, cx - 260, cy - 58, 520, 116, 18); ctx.fill();
  ctx.strokeStyle = '#e8212e'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#c40e1e'; ctx.font = 'bold 64px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('GOAL!', cx, cy - 8);
  const scorer = match.goalScorer ? `${match.goalScorer.name} scores for ${match.goalTeam === 'home' ? 'RED ROCKETS' : 'BLUE SHARKS'}!` : '';
  ctx.fillStyle = '#111'; ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText(scorer, cx, cy + 38);
  for (const c of match.confetti) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    ctx.fillStyle = c.color; ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.66);
    ctx.restore();
  }
}

export function drawTitleScreen(ctx, match) {
  ctx.fillStyle = 'rgba(4,12,28,0.45)'; ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe135'; ctx.font = 'bold 84px Arial, sans-serif';
  ctx.fillText('⚽ ROCKET SOCCER', CONFIG.width / 2, 250);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('RED ROCKETS  vs  BLUE SHARKS', CONFIG.width / 2, 330);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillText('5-a-side · 90 minutes · First to the final whistle wins', CONFIG.width / 2, 372);
  ctx.fillStyle = '#37d67a'; ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('Press ENTER to kick off', CONFIG.width / 2, 440);
  ctx.fillStyle = '#ffffff'; ctx.font = '18px Arial, sans-serif';
  ctx.fillText('Move: Arrows / WASD    Pass: X    Shoot: Space    Sprint: Shift (drains stamina)', CONFIG.width / 2, 490);
  ctx.fillText('You control the red player with the yellow ring — nearest to the ball.', CONFIG.width / 2, 520);
}

export function drawFullTimeScreen(ctx, match) {
  ctx.fillStyle = 'rgba(4,12,28,0.58)'; ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe135'; ctx.font = 'bold 72px Arial, sans-serif';
  ctx.fillText('FULL TIME', CONFIG.width / 2, 260);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 56px Arial, sans-serif';
  ctx.fillText(`RED ROCKETS  ${match.homeScore} — ${match.awayScore}  BLUE SHARKS`, CONFIG.width / 2, 350);
  ctx.fillStyle = match.homeScore === match.awayScore ? '#ffffff' : '#37d67a';
  ctx.font = 'bold 32px Arial, sans-serif';
  ctx.fillText(match.message, CONFIG.width / 2, 420);
  ctx.fillStyle = '#ffffff'; ctx.font = '22px Arial, sans-serif';
  ctx.fillText('Press ENTER to play again', CONFIG.width / 2, 480);
}

export function renderGame(ctx, match, crowd) {
  drawPitch(ctx, crowd);
  const all = [...match.home, ...match.away].sort((a, b) => a.y - b.y);
  for (const p of all) drawPlayer(ctx, p, p.isHome ? HOME_TEAM : AWAY_TEAM);
  drawBall(ctx, match.ball);
  drawScoreboard(ctx, match);
  drawStaminaBar(ctx, match.controlled);
  if (match.phase === 'goal') drawGoalBanner(ctx, match);
  if (match.phase === 'title') drawTitleScreen(ctx, match);
  if (match.phase === 'fulltime') drawFullTimeScreen(ctx, match);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
