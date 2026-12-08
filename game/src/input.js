// input.js — one job: keyboard (and click-to-move) input, edge-triggered actions.
export function createInput() {
  return {
    up: false, down: false, left: false, right: false, sprint: false,
    passPressed: false, shootPressed: false, confirmPressed: false,
    _passQueued: false, _shootQueued: false, _confirmQueued: false,
    mouseX: null, mouseY: null, mouseTarget: null,
  };
}

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
};

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    if (e.code in KEYMAP) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
    if (e.code === 'KeyX' || e.code === 'KeyK') { input._passQueued = true; e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'KeyJ') { input._shootQueued = true; e.preventDefault(); }
    if (e.code === 'Enter') { input._confirmQueued = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code in KEYMAP) input[KEYMAP[e.code]] = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseTarget = {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 800,
    };
  });
}

export function consumeActions(input) {
  input.passPressed = input._passQueued; input._passQueued = false;
  input.shootPressed = input._shootQueued; input._shootQueued = false;
  input.confirmPressed = input._confirmQueued; input._confirmQueued = false;
}

export function moveDirection(input) {
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (dx === 0 && dy === 0) return null;
  const len = Math.hypot(dx, dy);
  return { x: dx / len, y: dy / len };
}
