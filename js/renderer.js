import {
  CANVAS_WIDTH, CANVAS_HEIGHT,
  BANK_WIDTH, WATER_LEFT, WATER_RIGHT
} from './constants.js';

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawWater(time) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, '#1a7a8a');
    grad.addColorStop(0.5, '#156b7a');
    grad.addColorStop(1, '#0d4f6b');
    ctx.fillStyle = grad;
    ctx.fillRect(WATER_LEFT, 0, WATER_RIGHT - WATER_LEFT, CANVAS_HEIGHT);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      const baseY = ((time * 40 + i * 65) % (CANVAS_HEIGHT + 80)) - 40;
      ctx.beginPath();
      for (let x = WATER_LEFT; x < WATER_RIGHT; x += 3) {
        const y = baseY + Math.sin(x * 0.025 + time * 2 + i * 0.7) * 5;
        if (x === WATER_LEFT) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  drawBanks(time) {
    const ctx = this.ctx;

    this._drawBank(ctx, 0, BANK_WIDTH, false, time);
    this._drawBank(ctx, WATER_RIGHT, CANVAS_WIDTH, true, time);

    ctx.fillStyle = '#3B2814';
    ctx.fillRect(WATER_LEFT - 3, 0, 3, CANVAS_HEIGHT);
    ctx.fillRect(WATER_RIGHT, 0, 3, CANVAS_HEIGHT);

    ctx.fillStyle = '#5A3D20';
    ctx.fillRect(WATER_LEFT - 2, 0, 1, CANVAS_HEIGHT);
    ctx.fillRect(WATER_RIGHT + 1, 0, 1, CANVAS_HEIGHT);
  }

  _drawBank(ctx, x0, x1, isRight, time) {
    const w = x1 - x0;

    const grad = ctx.createLinearGradient(x0, 0, x1, 0);
    if (isRight) {
      grad.addColorStop(0, '#4a3520');
      grad.addColorStop(0.15, '#5c4228');
      grad.addColorStop(0.4, '#3d6b2e');
      grad.addColorStop(1, '#2d5a1e');
    } else {
      grad.addColorStop(0, '#2d5a1e');
      grad.addColorStop(0.6, '#3d6b2e');
      grad.addColorStop(0.85, '#5c4228');
      grad.addColorStop(1, '#4a3520');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, w, CANVAS_HEIGHT);

    if (!this._grassSeeds) {
      this._grassSeeds = [];
      for (let i = 0; i < 200; i++) {
        this._grassSeeds.push({
          xOff: Math.random(),
          y: Math.random() * CANVAS_HEIGHT,
          h: 4 + Math.random() * 8,
          lean: (Math.random() - 0.5) * 0.4,
          phase: Math.random() * Math.PI * 2,
          shade: Math.random()
        });
      }
    }

    const edgeStart = isRight ? x0 : x1 - w * 0.5;
    const edgeW = w * 0.5;

    for (const seed of this._grassSeeds) {
      const gx = edgeStart + seed.xOff * edgeW;
      const sway = Math.sin(time * 2 + seed.phase) * 1.5;
      const g = Math.floor(100 + seed.shade * 80);
      const r = Math.floor(30 + seed.shade * 30);
      ctx.strokeStyle = `rgb(${r}, ${g}, 20)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, seed.y);
      ctx.quadraticCurveTo(
        gx + seed.lean * seed.h + sway,
        seed.y - seed.h * 0.6,
        gx + seed.lean * seed.h * 1.5 + sway,
        seed.y - seed.h
      );
      ctx.stroke();
    }

    if (!this._flowerSeeds) {
      this._flowerSeeds = [];
      for (let i = 0; i < 20; i++) {
        this._flowerSeeds.push({
          xOff: Math.random(),
          y: Math.random() * CANVAS_HEIGHT,
          color: ['#F5E050', '#E8E8E8', '#D070D0', '#FF8080'][Math.floor(Math.random() * 4)],
          size: 1.5 + Math.random() * 1.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    for (const f of this._flowerSeeds) {
      const fx = edgeStart + f.xOff * edgeW;
      const sway = Math.sin(time * 1.5 + f.phase) * 1;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(fx + sway, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHUD(score, highScore) {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(WATER_LEFT, 0, WATER_RIGHT - WATER_LEFT, 50);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.floor(score)}`, WATER_LEFT + 12, 26);

    ctx.textAlign = 'right';
    ctx.font = '14px monospace';
    ctx.fillStyle = '#aaddff';
    ctx.fillText(`HI ${Math.floor(highScore)}`, WATER_RIGHT - 12, 26);

    ctx.restore();
  }

  drawTitle(highScore) {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("Ed's Big", CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.3);
    ctx.fillText("Swim", CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.3 + 50);

    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#aaddff';
    ctx.fillText('🏊 Bath Canal Edition 🏊', CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.3 + 100);

    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#fff';
    const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse;
    ctx.fillText('Tap to Play', CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.55);
    ctx.globalAlpha = 1;

    if (highScore > 0) {
      ctx.font = '16px monospace';
      ctx.fillStyle = '#FFD700';
      ctx.fillText(`High Score: ${Math.floor(highScore)}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.65);
    }

    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#88bbcc';
    ctx.fillText('Touch to swim • Avoid obstacles', CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.78);
    ctx.fillText("Don't let the current drag you down!", CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.78 + 22);

    ctx.restore();
  }

  drawGameOver(score, highScore, isNewHigh) {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const cx = CANVAS_WIDTH / 2;
    const cy = CANVAS_HEIGHT * 0.4;

    ctx.fillStyle = 'rgba(0, 30, 50, 0.85)';
    const boxW = 280;
    const boxH = 220;
    const bx = cx - boxW / 2;
    const by = cy - boxH / 2;
    ctx.beginPath();
    ctx.moveTo(bx + 12, by);
    ctx.lineTo(bx + boxW - 12, by);
    ctx.quadraticCurveTo(bx + boxW, by, bx + boxW, by + 12);
    ctx.lineTo(bx + boxW, by + boxH - 12);
    ctx.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - 12, by + boxH);
    ctx.lineTo(bx + 12, by + boxH);
    ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - 12);
    ctx.lineTo(bx, by + 12);
    ctx.quadraticCurveTo(bx, by, bx + 12, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#aaddff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAME OVER', cx, cy - 65);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px monospace';
    ctx.fillText(Math.floor(score), cx, cy - 15);

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#aaddff';
    ctx.fillText('SCORE', cx, cy - 40);

    if (isNewHigh) {
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('🏆 NEW HIGH SCORE! 🏆', cx, cy + 25);
    } else {
      ctx.fillStyle = '#888';
      ctx.font = '14px monospace';
      ctx.fillText(`Best: ${Math.floor(highScore)}`, cx, cy + 25);
    }

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fff';
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse;
    ctx.fillText('Tap to Retry', cx, cy + 70);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawNearMissText(x, y, age) {
    const ctx = this.ctx;
    const alpha = Math.max(0, 1 - age / 0.8);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+50', x, y - 30 - age * 40);
    ctx.restore();
  }
}
