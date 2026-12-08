[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/zenryumaken/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/zenryumaken/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# ⚽ Rocket Soccer

A complete, original 5-a-side soccer game that plays offline in a desktop browser.
You are the **Red Rockets** (red kits) against the **Blue Sharks** (blue kits): pass,
shoot, sprint and shape a move, beat the keeper, and win before the 90-minute clock
runs out.

## How to play

Open `game/index.html` in a desktop browser, or serve the folder with `node serve.ts`
and open http://localhost:8080.

- **Move:** Arrow keys or WASD (or click a spot on the pitch)
- **Pass:** X — finds the teammate best placed ahead of you
- **Shoot:** Space — aims at a corner; shots rise and dip
- **Sprint:** Shift — fast, but it drains stamina; tired players slow down
- **Kick off / play again:** Enter

You control the red player with the yellow ring — always the Red Rocket nearest
the ball. Your teammates hold their shape, the Sharks press and chase, and both
goalkeepers guard their line and dive at close shots.

## What is in the game

- A full match: title/kickoff screen, a 90-minute clock that counts down to full
  time, goals detected at both ends, a GOAL! celebration with confetti and a
  reacting crowd, a full-time result screen, and restart.
- Depth: passing, pressing, shooting, and a stamina meter that drains on sprint
  and shooting and regens when you rest — sprinting everywhere is punished, so
  shaping a move pays.
- Feel: passes roll, shots rise and dip, the ball leaves a motion trail at speed,
  and the crowd jumps when a goal goes in.
- Deterministic: seeded RNG (`?seed=`), a fixed timestep, and a simulated match
  clock — no wall-clock reads in game logic. Staged screenshots are available at
  `?shot=start|play|goal|end&seed=1`.

## Structure

`game/src/` is split into one file per job: `config.js` (tunables and teams),
`pitch.js` (pitch, goals, crowd), `players.js` (movement, stamina, pass, shoot,
press, shape), `ball.js` (ball physics and goal detection), `match.js` (clock,
score, kickoff, goals, full time), `input.js`, `audio.js` (synthesized sounds,
no files), `render.js` (players, scoreboard, HUD, banners), `shots.js`
(deterministic screenshot staging), and `main.js` (the game loop and AI).

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

MIT licensed. Original work — no commercial game, art, or names are copied.
