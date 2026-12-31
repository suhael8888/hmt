export class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  _ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration = 0.1, type = 'triangle', volume = 0.12, endFreq = null) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), ctx.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  swing(heavy = false) {
    this.playTone(heavy ? 180 : 280, heavy ? 0.22 : 0.12, 'sawtooth', heavy ? 0.14 : 0.08, 65);
  }

  hit(heavy = false) {
    this.playTone(heavy ? 110 : 160, heavy ? 0.18 : 0.1, 'square', heavy ? 0.18 : 0.12, 48);
  }

  breakObstacle() {
    this.playTone(220, 0.16, 'sawtooth', 0.13, 55);
  }

  jump() {
    this.playTone(260, 0.12, 'sine', 0.08, 460);
  }

  switchOn() {
    this.playTone(520, 0.14, 'triangle', 0.12, 780);
  }

  victory() {
    this.playTone(440, 0.18, 'triangle', 0.12, 660);
    setTimeout(() => this.playTone(660, 0.25, 'triangle', 0.12, 880), 130);
  }

  hurt() {
    this.playTone(150, 0.2, 'sawtooth', 0.14, 55);
  }
}
