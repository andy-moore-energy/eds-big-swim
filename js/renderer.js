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

  drawBanks() {
    const ctx = this.ctx;

    const bankGrad = ctx.createLinearGradient(0, 0, BANK_WIDTH, 0);
    bankGrad.addColorStop(0, '#3d2b1f');
    bankGrad.addColorStop(0.5, '#5c4033');
    bankGrad.addColorStop(1, '#4a7c59');

    ctx.fillStyle = bankGrad;
    ctx.fillRect(0, 0, BANK_WIDTH, CANVAS_HEIGHT);

    const bankGradR = ctx.createLinearGradient(WATER_RIGHT, 0, CANVAS_WIDTH, 0);
    bankGradR.addColorStop(0, '#4a7c59');
    bankGradR.addColorStop(0.5, '#5c4033');
    bankGradR.addColorStop(1, '#3d2b1f');

    ctx.fillStyle = bankGradR;
    ctx.fillRect(WATER_RIGHT, 0, BANK_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(WATER_LEFT, 0);
    ctx.lineTo(WATER_LEFT, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(WATER_RIGHT, 0);
    ctx.lineTo(WATER_RIGHT, CANVAS_HEIGHT);
    ctx.stroke();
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
