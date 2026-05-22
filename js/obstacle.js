import {
  CANVAS_HEIGHT,
  WATER_LEFT, WATER_RIGHT,
  SPAWN_INTERVAL_INITIAL, SPAWN_INTERVAL_MIN,
  OBSTACLE_SPEED_INITIAL, OBSTACLE_SPEED_MAX,
  DIFFICULTY_RAMP_TIME, PLAYER_RADIUS
} from './constants.js';
import { randBetween, clamp } from './utils.js';

const OBSTACLE_TYPES = [
  {
    name: 'narrowboat',
    width: 110, height: 36,
    color: '#8B4513', detail: '#654321',
    speedMod: 1.0, fromSide: false,
    label: 'BOAT'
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
    width: 90, height: 22,
    color: '#5C4033', detail: '#3E2723',
    speedMod: 1.1, fromSide: false,
    label: 'LOG'
  },
  {
    name: 'barge',
    width: 100, height: 40,
    color: '#B22222', detail: '#8B0000',
    speedMod: 0.6, fromSide: true,
    label: 'BARGE'
  },
  {
    name: 'kayak',
    width: 60, height: 20,
    color: '#FF4500', detail: '#CC3700',
    speedMod: 1.5, fromSide: true,
    label: '🛶'
  }
];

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

  update(dt, _elapsed) {
    this.spawnTime += dt;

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

    ctx.fillStyle = this.type.color;
    const r = 4;
    ctx.beginPath();
    ctx.moveTo(this.x + r, this.y);
    ctx.lineTo(this.x + this.width - r, this.y);
    ctx.quadraticCurveTo(this.x + this.width, this.y, this.x + this.width, this.y + r);
    ctx.lineTo(this.x + this.width, this.y + this.height - r);
    ctx.quadraticCurveTo(this.x + this.width, this.y + this.height, this.x + this.width - r, this.y + this.height);
    ctx.lineTo(this.x + r, this.y + this.height);
    ctx.quadraticCurveTo(this.x, this.y + this.height, this.x, this.y + this.height - r);
    ctx.lineTo(this.x, this.y + r);
    ctx.quadraticCurveTo(this.x, this.y, this.x + r, this.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = this.type.detail;
    ctx.fillRect(this.x + 3, this.y + 3, this.width - 6, this.height - 6);

    ctx.fillStyle = '#fff';
    ctx.font = `${Math.min(this.height - 8, 20)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.type.label,
      this.x + this.width / 2,
      this.y + this.height / 2
    );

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

  update(dt) {
    this.elapsed += dt;
    this.timeSinceSpawn += dt * 1000;

    if (this.timeSinceSpawn >= this._spawnInterval()) {
      this.timeSinceSpawn = 0;
      this._spawn();
    }

    for (const obs of this.obstacles) {
      obs.update(dt, this.elapsed);
    }

    this.obstacles = this.obstacles.filter(o => o.alive);
  }

  _spawn() {
    const speed = this._obstacleSpeed();
    const sideChance = 0.25 * this._difficulty();
    const fromSide = Math.random() < sideChance;

    let type;
    if (fromSide) {
      const sideTypes = OBSTACLE_TYPES.filter(t => t.fromSide);
      type = sideTypes[Math.floor(Math.random() * sideTypes.length)];
    } else {
      const topTypes = OBSTACLE_TYPES.filter(t => !t.fromSide);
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
