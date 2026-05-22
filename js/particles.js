import { randBetween } from './utils.js';

class Particle {
  constructor(x, y, vx, vy, life, color, size) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.color = color;
    this.size = size;
    this.alive = true;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 80 * dt;
    this.life -= dt;
    if (this.life <= 0) this.alive = false;
  }

  draw(ctx) {
    const alpha = this.life / this.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  splash(x, y) {
    for (let i = 0; i < 20; i++) {
      this.particles.push(new Particle(
        x, y,
        randBetween(-120, 120),
        randBetween(-200, -50),
        randBetween(0.4, 1.0),
        ['#fff', '#aaddff', '#88ccee'][Math.floor(Math.random() * 3)],
        randBetween(2, 6)
      ));
    }
  }

  nearMiss(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      this.particles.push(new Particle(
        x, y,
        Math.cos(angle) * 60,
        Math.sin(angle) * 60,
        0.6,
        '#FFD700',
        3
      ));
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.update(dt);
    }
    this.particles = this.particles.filter(p => p.alive);
  }

  draw(ctx) {
    for (const p of this.particles) {
      p.draw(ctx);
    }
  }
}
