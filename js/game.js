import {
  POINTS_PER_SECOND, NEAR_MISS_BONUS, NEAR_MISS_DISTANCE,
  PLAYER_RADIUS
} from './constants.js';
import { Player } from './player.js';
import { ObstacleSpawner } from './obstacle.js';
import { ParticleSystem } from './particles.js';
import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Camera } from './camera.js';
import { circleRectCollision, circleRectDistance } from './utils.js';

const State = {
  TITLE: 'title',
  PLAYING: 'playing',
  GAME_OVER: 'game_over'
};

export class Game {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.renderer = new Renderer(ctx);
    this.input = new Input(canvas);
    this.player = new Player();
    this.spawner = new ObstacleSpawner();
    this.particles = new ParticleSystem();
    this.audio = new Audio();
    this.camera = new Camera();

    this.state = State.TITLE;
    this.score = 0;
    this.displayScore = 0;
    this.highScore = parseInt(localStorage.getItem('ed-highscore')) || 0;
    this.isNewHigh = false;
    this.gameOverDelay = 0;
    this.shakeTime = 0;
    this.nearMissTexts = [];
    this.nextScoreMilestone = 500;
    this.time = 0;

    this._bindTap();
  }

  _bindTap() {
    const handler = (_e) => {
      if (this.state === State.TITLE) {
        this.audio.init();
        this._startGame();
      } else if (this.state === State.GAME_OVER && this.gameOverDelay > 0.5) {
        this._startGame();
      }
    };

    this.canvas.addEventListener('touchstart', handler, { passive: true });
    this.canvas.addEventListener('mousedown', handler);
  }

  _startGame() {
    this.state = State.PLAYING;
    this.score = 0;
    this.displayScore = 0;
    this.isNewHigh = false;
    this.shakeTime = 0;
    this.nearMissTexts = [];
    this.nextScoreMilestone = 500;
    this.player.reset();
    this.spawner.reset();
    this.particles.particles = [];
  }

  _die() {
    this.state = State.GAME_OVER;
    this.gameOverDelay = 0;
    this.shakeTime = 0.3;
    this.particles.splash(this.player.x, this.player.y);
    this.audio.death();

    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.isNewHigh = true;
      localStorage.setItem('ed-highscore', Math.floor(this.highScore));
    }
  }

  update(dt) {
    this.time += dt;

    if (this.state === State.PLAYING) {
      this.player.update(dt, this.input.target);
      this.spawner.update(dt, this.player.x, this.player.y);
      this.particles.update(dt);

      if (!this.player.alive) {
        this._die();
        return;
      }

      this.score += POINTS_PER_SECOND * dt;
      this.displayScore += (this.score - this.displayScore) * Math.min(1, dt * 8);

      if (this.score >= this.nextScoreMilestone) {
        this.audio.score();
        this.nextScoreMilestone += 500;
      }

      for (const obs of this.spawner.obstacles) {
        if (circleRectCollision(
          this.player.x, this.player.y, PLAYER_RADIUS,
          obs.x, obs.y, obs.width, obs.height
        )) {
          this.player.alive = false;
          this._die();
          return;
        }

        if (!obs.passed) {
          const dist = circleRectDistance(
            this.player.x, this.player.y,
            obs.x, obs.y, obs.width, obs.height
          );
          if (dist < PLAYER_RADIUS + NEAR_MISS_DISTANCE && dist >= PLAYER_RADIUS) {
            if (obs.direction === 'down' && obs.y > this.player.y) {
              obs.passed = true;
              this.score += NEAR_MISS_BONUS;
              this.nearMissTexts.push({ x: this.player.x, y: this.player.y, age: 0 });
              this.particles.nearMiss(this.player.x, this.player.y);
              this.audio.nearMiss();
            }
          }
          if (obs.direction === 'down' && obs.y > this.player.y + PLAYER_RADIUS + NEAR_MISS_DISTANCE) {
            obs.passed = true;
          }
        }
      }

      this.nearMissTexts = this.nearMissTexts.filter(t => {
        t.age += dt;
        return t.age < 0.8;
      });
    }

    if (this.state === State.GAME_OVER) {
      this.gameOverDelay += dt;
      this.particles.update(dt);
    }

    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTime > 0) {
      const intensity = this.shakeTime * 20;
      ctx.translate(
        (Math.random() - 0.5) * intensity,
        (Math.random() - 0.5) * intensity
      );
    }

    this.renderer.clear();
    this.renderer.drawWater(this.time);
    this.renderer.drawBanks(this.time);

    if (this.state === State.PLAYING) {
      this.spawner.draw(ctx);
      this.player.draw(ctx, this.time);
      this.particles.draw(ctx);
      for (const t of this.nearMissTexts) {
        this.renderer.drawNearMissText(t.x, t.y, t.age);
      }
      this.renderer.drawHUD(this.displayScore, this.highScore);
    }

    if (this.state === State.TITLE) {
      this.renderer.drawTitle(this.highScore);
    }

    if (this.state === State.GAME_OVER) {
      this.spawner.draw(ctx);
      this.particles.draw(ctx);
      this.renderer.drawHUD(this.displayScore, this.highScore);
      this.renderer.drawGameOver(this.score, this.highScore, this.isNewHigh);
    }

    ctx.restore();
  }

  openCamera() {
    this.camera.open((dataUrl) => {
      if (dataUrl) {
        this.player._loadAvatar();
      }
    });
  }
}
