import {
  DRIFT_SPEED, SWIM_SPEED, PLAYER_RADIUS,
  WATER_LEFT, WATER_RIGHT, CANVAS_HEIGHT, CANVAS_WIDTH
} from './constants.js';
import { clamp, distance } from './utils.js';

export class Player {
  constructor() {
    this.radius = PLAYER_RADIUS;
    this.reset();
    this.avatar = null;
    this._loadAvatar();
  }

  _loadAvatar() {
    const stored = localStorage.getItem('ed-avatar');
    const src = stored || 'assets/ed.jpg';
    const img = new Image();
    img.onload = () => { this.avatar = img; };
    img.src = src;
  }

  reset() {
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT * 0.3;
    this.alive = true;
    this.angle = 0;
    this.bobPhase = 0;
  }

  update(dt, target) {
    if (!this.alive) return;

    this.bobPhase += dt * 4;

    if (target) {
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = distance(this.x, this.y, target.x, target.y);

      if (dist > 2) {
        const speed = Math.min(SWIM_SPEED, dist / dt);
        this.x += (dx / dist) * speed * dt;
        this.y += (dy / dist) * speed * dt;
        this.angle = Math.atan2(dy, dx);
      }
    }

    this.y += DRIFT_SPEED * dt;

    this.x = clamp(this.x, WATER_LEFT + this.radius, WATER_RIGHT - this.radius);
    this.y = clamp(this.y, this.radius, CANVAS_HEIGHT + this.radius);

    if (this.y >= CANVAS_HEIGHT - this.radius / 2) {
      this.alive = false;
    }
  }

  draw(ctx, time) {
    if (!this.alive) return;

    const bobY = Math.sin(this.bobPhase) * 2;
    const drawX = this.x;
    const drawY = this.y + bobY;

    ctx.save();
    ctx.translate(drawX, drawY);

    if (this.avatar) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(
        this.avatar,
        -this.radius, -this.radius,
        this.radius * 2, this.radius * 2
      );
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ff6b35';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(drawX, drawY, this.radius + 4, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + 0.1 * Math.sin(time * 3)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}
