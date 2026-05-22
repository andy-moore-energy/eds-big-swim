export class Audio {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.muted = false;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new AudioContext();
      this.ready = true;
    } catch (_e) {
      this.ready = false;
    }
  }

  _tone(freq, duration, type = 'sine', volume = 0.15) {
    if (!this.ready || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  splash() {
    this._tone(200, 0.3, 'sine', 0.1);
    this._tone(150, 0.4, 'sine', 0.08);
  }

  nearMiss() {
    this._tone(800, 0.15, 'sine', 0.12);
    setTimeout(() => this._tone(1000, 0.1, 'sine', 0.1), 80);
  }

  death() {
    this._tone(300, 0.2, 'square', 0.15);
    setTimeout(() => this._tone(200, 0.3, 'square', 0.12), 150);
    setTimeout(() => this._tone(100, 0.5, 'square', 0.1), 350);
  }

  score() {
    this._tone(600, 0.1, 'sine', 0.1);
    setTimeout(() => this._tone(800, 0.15, 'sine', 0.1), 100);
  }

  toggle() {
    this.muted = !this.muted;
    return this.muted;
  }
}
