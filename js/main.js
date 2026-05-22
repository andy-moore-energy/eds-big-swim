import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { Game } from './game.js';

const canvas = document.getElementById('game-canvas');
const dpr = window.devicePixelRatio || 1;

canvas.width = CANVAS_WIDTH * dpr;
canvas.height = CANVAS_HEIGHT * dpr;
canvas.logicalWidth = CANVAS_WIDTH;
canvas.logicalHeight = CANVAS_HEIGHT;

const ctx = canvas.getContext('2d');
ctx.scale(dpr, dpr);

function resize() {
  const windowW = window.innerWidth;
  const windowH = window.innerHeight;
  const aspect = CANVAS_WIDTH / CANVAS_HEIGHT;
  const windowAspect = windowW / windowH;

  let cssW, cssH;
  if (windowAspect > aspect) {
    cssH = windowH;
    cssW = windowH * aspect;
  } else {
    cssW = windowW;
    cssH = windowW / aspect;
  }

  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.style.left = (windowW - cssW) / 2 + 'px';
  canvas.style.top = (windowH - cssH) / 2 + 'px';
}

resize();
window.addEventListener('resize', resize);

const game = new Game(canvas, ctx);

const avatarBtn = document.getElementById('avatar-btn');
if (avatarBtn) {
  avatarBtn.addEventListener('click', () => game.openCamera());
}

const muteBtn = document.getElementById('mute-btn');
if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    game.audio.init();
    const muted = game.audio.toggle();
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });
}

let lastTime = 0;
function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  game.update(dt);
  game.render();

  requestAnimationFrame(loop);
}

requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  requestAnimationFrame(loop);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    lastTime = performance.now();
  }
});
