import {
  CANVAS_HEIGHT, DRIFT_SPEED,
  WATER_LEFT, WATER_RIGHT,
  SPAWN_INTERVAL_INITIAL, SPAWN_INTERVAL_MIN,
  OBSTACLE_SPEED_INITIAL, OBSTACLE_SPEED_MAX,
  DIFFICULTY_RAMP_TIME, PLAYER_RADIUS
} from './constants.js';
import { randBetween, clamp } from './utils.js';

const OBSTACLE_TYPES = [
  {
    name: 'narrowboat',
    width: 28, height: 110,
    color: '#8B4513', detail: '#654321',
    speedMod: 1.0, fromSide: false,
    customDraw: 'narrowboat'
  },
  {
    name: 'pirate',
    width: 70, height: 55,
    color: '#2a2a2a', detail: '#111',
    speedMod: 0.8, fromSide: false,
    sway: 30,
    label: '☠️'
  },
  {
    name: 'trolley',
    width: 35, height: 38,
    color: '#888', detail: '#666',
    speedMod: 1.3, fromSide: false,
    wobble: true,
    label: '🛒'
  },
  {
    name: 'duck',
    width: 28, height: 28,
    color: '#FFD700', detail: '#FFA500',
    speedMod: 0.7, fromSide: false,
    label: '🦆'
  },
  {
    name: 'log',
    width: 20, height: 85,
    color: '#5C4033', detail: '#3E2723',
    speedMod: 1.1, fromSide: false,
    customDraw: 'log'
  },
  {
    name: 'barge',
    width: 100, height: 40,
    color: '#B22222', detail: '#8B0000',
    speedMod: 0.6, fromSide: true,
    label: '🚢'
  },
  {
    name: 'kayak',
    width: 60, height: 20,
    color: '#FF4500', detail: '#CC3700',
    speedMod: 1.5, fromSide: true,
    label: '🛶'
  },
  {
    name: 'shark',
    width: 45, height: 45,
    color: '#4a6a7a', detail: '#3a5060',
    speedMod: 0.6, fromSide: false,
    tracks: true,
    rare: true,
    label: '🦈'
  },
  {
    name: 'crocodile',
    width: 80, height: 28,
    color: '#3B5323', detail: '#2E4218',
    speedMod: 0.9, fromSide: false,
    sway: 15,
    rare: true,
    label: '🐊'
  },
  {
    name: 'swan',
    width: 35, height: 35,
    color: '#F0F0F0', detail: '#D8D8D8',
    speedMod: 0.5, fromSide: false,
    sway: 20,
    rare: true,
    label: '🦢'
  }
];

const CUSTOM_DRAWS = {
  narrowboat(ctx, x, y, w, h, _t) {
    const cx = x + w / 2;

    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#2E5A1E';
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.bezierCurveTo(x + w + 4, y + h * 0.15, x + w + 4, y + h * 0.85, cx, y + h);
    ctx.bezierCurveTo(x - 4, y + h * 0.85, x - 4, y + h * 0.15, cx, y);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = '#3D7A28';
    ctx.beginPath();
    ctx.moveTo(cx, y + 6);
    ctx.bezierCurveTo(x + w - 1, y + h * 0.18, x + w - 1, y + h * 0.82, cx, y + h - 6);
    ctx.bezierCurveTo(x + 1, y + h * 0.82, x + 1, y + h * 0.18, cx, y + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1a3d10';
    ctx.fillRect(cx - 6, y + h * 0.25, 12, 14);
    ctx.fillStyle = '#4a2800';
    ctx.fillRect(cx - 5, y + h * 0.25 + 1, 10, 12);

    ctx.fillStyle = '#C8A882';
    ctx.fillRect(cx - 1, y + h * 0.08, 2, h * 0.15);

    ctx.fillStyle = '#D44';
    ctx.beginPath();
    ctx.moveTo(cx + 1, y + h * 0.08);
    ctx.lineTo(cx + 8, y + h * 0.12);
    ctx.lineTo(cx + 1, y + h * 0.16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFD700';
    for (let i = 0; i < 3; i++) {
      const wy = y + h * (0.5 + i * 0.12);
      ctx.fillRect(cx - 3, wy, 6, 2);
    }

    ctx.strokeStyle = '#1a3d10';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 5, y + h * 0.42);
    ctx.lineTo(cx + 5, y + h * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, y + h * 0.78);
    ctx.lineTo(cx + 5, y + h * 0.78);
    ctx.stroke();
  },

  log(ctx, x, y, w, h, _t) {
    const cx = x + w / 2;

    ctx.shadowColor = 'rgba(0,0,0,0.25)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#5C4033';
    ctx.beginPath();
    ctx.ellipse(cx, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = '#6B4D3A';
    ctx.beginPath();
    ctx.ellipse(cx, y + h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4A3228';
    ctx.lineWidth = 0.8;
    for (let i = 1; i < 6; i++) {
      const ky = y + (h / 6) * i;
      ctx.beginPath();
      ctx.moveTo(x + 3, ky + Math.sin(i) * 2);
      ctx.quadraticCurveTo(cx, ky + Math.cos(i * 2) * 3, x + w - 3, ky + Math.sin(i + 1) * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#7A5C4A';
    ctx.beginPath();
    ctx.ellipse(cx + 2, y + 6, 3, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4A3228';
    ctx.beginPath();
    ctx.ellipse(cx + 2, y + 6, 1.5, 2, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3E7A28';
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(x + w - 2, y + h * 0.7, 4, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
};

export class Obstacle {
  constructor(type, x, y, speed, direction) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.width = type.width;
    this.height = type.height;
    this.speed = speed * type.speedMod;
    this.direction = direction;
    this.spawnTime = 0;
    this.passed = false;
    this.alive = true;
  }

  update(dt, _elapsed, playerX, playerY) {
    this.spawnTime += dt;

    if (this.type.tracks && playerX !== null) {
      this.y += DRIFT_SPEED * 0.7 * dt;

      const cycle = this.spawnTime % 3.5;
      const isTracking = cycle < 2.0;

      if (isTracking) {
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        const dx = playerX - cx;
        const dy = playerY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 1) {
          const trackSpeed = this.speed * 0.8;
          this.x += (dx / dist) * trackSpeed * dt;
          this.y += (dy / dist) * trackSpeed * dt * 0.3;
        }
      }

      this.x = clamp(this.x, WATER_LEFT, WATER_RIGHT - this.width);
      if (this.y > CANVAS_HEIGHT + this.height) this.alive = false;
      return;
    }

    if (this.direction === 'down') {
      this.y += this.speed * dt;

      if (this.type.sway) {
        this.x += Math.sin(this.spawnTime * 1.5) * this.type.sway * dt;
        this.x = clamp(this.x, WATER_LEFT, WATER_RIGHT - this.width);
      }
      if (this.type.wobble) {
        this.x += Math.sin(this.spawnTime * 4) * 40 * dt;
        this.x = clamp(this.x, WATER_LEFT, WATER_RIGHT - this.width);
      }

      if (this.y > CANVAS_HEIGHT + this.height) {
        this.alive = false;
      }
    } else if (this.direction === 'left') {
      this.x -= this.speed * dt;
      if (this.x + this.width < WATER_LEFT) this.alive = false;
    } else if (this.direction === 'right') {
      this.x += this.speed * dt;
      if (this.x > WATER_RIGHT) this.alive = false;
    }
  }

  draw(ctx) {
    ctx.save();

    if (this.type.customDraw) {
      CUSTOM_DRAWS[this.type.customDraw](ctx, this.x, this.y, this.width, this.height, this.spawnTime);
      ctx.restore();
      return;
    }

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    const size = Math.min(this.width, this.height);

    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = this.type.color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = this.type.detail;
    ctx.beginPath();
    ctx.ellipse(cx, cy, this.width / 2 - 3, this.height / 2 - 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.type.label) {
      ctx.fillStyle = '#fff';
      ctx.font = `${Math.min(size - 6, 22)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.type.label, cx, cy);
    }

    ctx.restore();
  }
}

export class ObstacleSpawner {
  constructor() {
    this.obstacles = [];
    this.timeSinceSpawn = 0;
    this.elapsed = 0;
  }

  reset() {
    this.obstacles = [];
    this.timeSinceSpawn = 0;
    this.elapsed = 0;
  }

  _difficulty() {
    const t = clamp(this.elapsed / DIFFICULTY_RAMP_TIME, 0, 1);
    return t;
  }

  _spawnInterval() {
    const d = this._difficulty();
    return SPAWN_INTERVAL_INITIAL + (SPAWN_INTERVAL_MIN - SPAWN_INTERVAL_INITIAL) * d;
  }

  _obstacleSpeed() {
    const d = this._difficulty();
    return OBSTACLE_SPEED_INITIAL + (OBSTACLE_SPEED_MAX - OBSTACLE_SPEED_INITIAL) * d;
  }

  _hasPassableGap(newObs) {
    const minGap = PLAYER_RADIUS * 3;
    const activeInZone = this.obstacles.filter(o =>
      o.alive && o.direction === 'down' && o.y < 100 && o.y > -o.height * 2
    );
    activeInZone.push(newObs);

    activeInZone.sort((a, b) => a.x - b.x);

    let prevRight = WATER_LEFT;
    for (const obs of activeInZone) {
      if (obs.x - prevRight >= minGap) return true;
      prevRight = Math.max(prevRight, obs.x + obs.width);
    }
    return (WATER_RIGHT - prevRight) >= minGap;
  }

  update(dt, playerX, playerY) {
    this.elapsed += dt;
    this.timeSinceSpawn += dt * 1000;

    if (this.timeSinceSpawn >= this._spawnInterval()) {
      this.timeSinceSpawn = 0;
      this._spawn();
    }

    for (const obs of this.obstacles) {
      obs.update(dt, this.elapsed, playerX, playerY);
    }

    this.obstacles = this.obstacles.filter(o => o.alive);
  }

  _spawn() {
    const speed = this._obstacleSpeed();
    const sideChance = 0.25 * this._difficulty();
    const fromSide = Math.random() < sideChance;

    let type;
    const isRare = Math.random() < 0.1;
    if (fromSide) {
      const sideTypes = OBSTACLE_TYPES.filter(t => t.fromSide);
      type = sideTypes[Math.floor(Math.random() * sideTypes.length)];
    } else if (isRare) {
      const rareTypes = OBSTACLE_TYPES.filter(t => t.rare && !t.fromSide);
      type = rareTypes[Math.floor(Math.random() * rareTypes.length)];
    } else {
      const topTypes = OBSTACLE_TYPES.filter(t => !t.fromSide && !t.rare);
      type = topTypes[Math.floor(Math.random() * topTypes.length)];
    }

    let obs;
    if (fromSide) {
      const goRight = Math.random() < 0.5;
      const x = goRight ? WATER_LEFT - type.width : WATER_RIGHT;
      const y = randBetween(CANVAS_HEIGHT * 0.1, CANVAS_HEIGHT * 0.7);
      obs = new Obstacle(type, x, y, speed * 0.8, goRight ? 'right' : 'left');
    } else {
      const x = randBetween(WATER_LEFT, WATER_RIGHT - type.width);
      const y = -type.height;
      obs = new Obstacle(type, x, y, speed, 'down');

      if (!this._hasPassableGap(obs)) return;
    }

    this.obstacles.push(obs);
  }

  draw(ctx) {
    for (const obs of this.obstacles) {
      obs.draw(ctx);
    }
  }
}
