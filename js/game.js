// === js/storage.js ===
const STORAGE_KEY = 'hammer_time_progress_v1';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { unlockedLevels: 1, highScores: {} };
    const parsed = JSON.parse(raw);
    return {
      unlockedLevels: Math.max(1, Math.min(10, Number(parsed.unlockedLevels) || 1)),
      highScores: parsed.highScores && typeof parsed.highScores === 'object' ? parsed.highScores : {},
    };
  } catch {
    return { unlockedLevels: 1, highScores: {} };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function recordLevelCompletion(progress, levelId, score, totalLevels = 10) {
  const prevBest = progress.highScores[levelId] || 0;
  if (score > prevBest) {
    progress.highScores[levelId] = score;
  }
  if (levelId >= progress.unlockedLevels && levelId < totalLevels) {
    progress.unlockedLevels = levelId + 1;
  }
  saveProgress(progress);
  return progress;
}


// === js/audio.js ===
class SoundEngine {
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


// === js/effects.js ===
class EffectsManager {
  constructor() {
    this.particles = [];
    this.shakeTime = 0;
    this.shakeMag = 0;
  }

  addShake(mag = 6, duration = 0.16) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnBurst(x, y, color = '#f5b942', count = 12, speed = 220) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        size: 3 + Math.random() * 4,
        color,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      if (this.shakeTime <= 0) this.shakeMag = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  applyShake(ctx) {
    if (this.shakeTime > 0) {
      const dx = (Math.random() - 0.5) * this.shakeMag * 2;
      const dy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(dx, dy);
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }
}


// === js/levels.js ===
const LEVEL_DEFS = [];

function makeGround(y = 610, w = 1280) {
  return { x: 0, y, w, h: 120, color: '#3b3347' };
}

// Phase 6: Level 1 - Hammer Training Ground
LEVEL_DEFS.push({
  id: 1,
  name: 'Hammer Training Ground',
  theme: 'training',
  sky: ['#262338', '#46374f'],
  timeLimit: 120,
  spawn: { x: 80, y: 520 },
  hint: 'Move: A/D â€¢ Jump: Space â€¢ Smash crates & enemies: J/K â€¢ Exit: E',
  platforms: [
    makeGround(),
    { x: 260, y: 495, w: 180, h: 24, color: '#5c4f6b' },
    { x: 560, y: 430, w: 200, h: 24, color: '#5c4f6b' },
    { x: 880, y: 490, w: 190, h: 24, color: '#5c4f6b' },
  ],
  obstacles: [
    { id: 'l1-c1', x: 320, y: 560, w: 50, h: 50, hp: 25, maxHp: 25, kind: 'crate', points: 50 },
    { id: 'l1-c2', x: 640, y: 380, w: 50, h: 50, hp: 25, maxHp: 25, kind: 'crate', points: 50 },
    { id: 'l1-s1', x: 780, y: 540, w: 56, h: 70, hp: 50, maxHp: 50, kind: 'stone', points: 80 },
  ],
  enemies: [
    { kind: 'grunt', x: 480, y: 550, minX: 400, maxX: 680 },
    { kind: 'grunt', x: 930, y: 430, minX: 880, maxX: 1030 },
  ],
  hazards: [],
  switches: [],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true },
});

// Phase 7: Level 2 - Forge of Destruction
LEVEL_DEFS.push({
  id: 2,
  name: 'Forge of Destruction',
  theme: 'forge',
  sky: ['#2b130f', '#521e14'],
  timeLimit: 130,
  spawn: { x: 70, y: 520 },
  hint: 'Activate the forge switch [E] and smash metal barriers with Heavy Smash [K].',
  platforms: [
    { x: 0, y: 610, w: 340, h: 120, color: '#47312e' },
    { x: 520, y: 610, w: 300, h: 120, color: '#47312e' },
    { x: 960, y: 610, w: 320, h: 120, color: '#47312e' },
    { x: 350, y: 520, w: 140, h: 22, color: '#7a4b3a', moving: true, minX: 330, maxX: 430, speed: 65, dir: 1 },
    { x: 820, y: 460, w: 130, h: 22, color: '#7a4b3a', moving: true, minX: 790, maxX: 890, speed: 80, dir: -1 },
  ],
  obstacles: [
    { id: 'l2-m1', x: 580, y: 530, w: 54, h: 80, hp: 75, maxHp: 75, kind: 'metal', points: 120 },
    { id: 'l2-c1', x: 240, y: 560, w: 50, h: 50, hp: 25, maxHp: 25, kind: 'crate', points: 50 },
  ],
  enemies: [
    { kind: 'warrior', x: 640, y: 546, minX: 540, maxX: 780 },
    { kind: 'grunt', x: 1030, y: 550, minX: 970, maxX: 1120 },
  ],
  hazards: [
    { kind: 'lava', x: 340, y: 645, w: 180, h: 75 },
    { kind: 'lava', x: 820, y: 645, w: 140, h: 75 },
  ],
  switches: [
    { id: 'l2-sw1', x: 190, y: 564, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 8: Level 3 - Crystal Cavern
LEVEL_DEFS.push({
  id: 3,
  name: 'Crystal Cavern',
  theme: 'crystal',
  sky: ['#0d1e33', '#1d3c5e'],
  timeLimit: 135,
  spawn: { x: 70, y: 520 },
  hint: 'Shatter crystals and activate the cavern switch to unlock the gate.',
  platforms: [
    { x: 0, y: 610, w: 300, h: 120, color: '#274059' },
    { x: 380, y: 530, w: 220, h: 26, color: '#335c81' },
    { x: 690, y: 470, w: 210, h: 26, color: '#335c81' },
    { x: 960, y: 610, w: 320, h: 120, color: '#274059' },
    { x: 460, y: 380, w: 180, h: 24, color: '#3d709c' },
  ],
  obstacles: [
    { id: 'l3-cr1', x: 470, y: 460, w: 46, h: 70, hp: 40, maxHp: 40, kind: 'crystal', points: 100 },
    { id: 'l3-cr2', x: 760, y: 400, w: 46, h: 70, hp: 40, maxHp: 40, kind: 'crystal', points: 100 },
    { id: 'l3-cr3', x: 1010, y: 540, w: 46, h: 70, hp: 40, maxHp: 40, kind: 'crystal', points: 100 },
  ],
  enemies: [
    { kind: 'guardian', x: 520, y: 464, minX: 390, maxX: 560 },
    { kind: 'warrior', x: 1040, y: 546, minX: 980, maxX: 1120 },
  ],
  hazards: [
    { kind: 'pit', x: 300, y: 690, w: 660, h: 40 },
  ],
  switches: [
    { id: 'l3-sw1', x: 520, y: 334, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 9: Level 4 - Collapsing Fortress
LEVEL_DEFS.push({
  id: 4,
  name: 'Collapsing Fortress',
  theme: 'fortress',
  sky: ['#262426', '#4a413e'],
  timeLimit: 125,
  spawn: { x: 70, y: 520 },
  hint: 'Watch for collapsing stone bridges and falling rocks!',
  platforms: [
    { x: 0, y: 610, w: 280, h: 120, color: '#544e4a' },
    { x: 320, y: 540, w: 150, h: 24, color: '#6e655f', collapsing: true },
    { x: 520, y: 480, w: 170, h: 24, color: '#6e655f', collapsing: true },
    { x: 740, y: 520, w: 180, h: 24, color: '#544e4a' },
    { x: 960, y: 610, w: 320, h: 120, color: '#544e4a' },
  ],
  obstacles: [
    { id: 'l4-s1', x: 200, y: 520, w: 50, h: 90, hp: 50, maxHp: 50, kind: 'stone', points: 90 },
    { id: 'l4-s2', x: 800, y: 440, w: 54, h: 80, hp: 60, maxHp: 60, kind: 'stone', points: 90 },
  ],
  enemies: [
    { kind: 'armored', x: 750, y: 452, minX: 740, maxX: 880 },
    { kind: 'warrior', x: 1020, y: 546, minX: 960, maxX: 1130 },
  ],
  hazards: [
    { kind: 'fallingRock', x: 420, y: 60, w: 36, h: 36, speed: 240, baseY: 60 },
    { kind: 'fallingRock', x: 650, y: 180, w: 36, h: 36, speed: 280, baseY: 40 },
  ],
  switches: [
    { id: 'l4-sw1', x: 870, y: 474, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 10: Level 5 - Volcanic Battlefield
LEVEL_DEFS.push({
  id: 5,
  name: 'Volcanic Battlefield',
  theme: 'volcano',
  sky: ['#330e09', '#6b1d12'],
  timeLimit: 130,
  spawn: { x: 70, y: 520 },
  hint: 'Avoid lava rivers and fire traps! Conserve hammer energy for heavy blows.',
  platforms: [
    { x: 0, y: 610, w: 260, h: 120, color: '#3b2421' },
    { x: 380, y: 560, w: 180, h: 24, color: '#522c26' },
    { x: 640, y: 500, w: 180, h: 24, color: '#522c26' },
    { x: 920, y: 610, w: 360, h: 120, color: '#3b2421' },
  ],
  obstacles: [
    { id: 'l5-r1', x: 430, y: 490, w: 54, h: 70, hp: 55, maxHp: 55, kind: 'stone', points: 100 },
    { id: 'l5-r2', x: 970, y: 530, w: 54, h: 80, hp: 70, maxHp: 70, kind: 'metal', points: 120 },
  ],
  enemies: [
    { kind: 'fire', x: 690, y: 438, minX: 640, maxX: 780 },
    { kind: 'fire', x: 1040, y: 548, minX: 960, maxX: 1140 },
  ],
  hazards: [
    { kind: 'lava', x: 260, y: 645, w: 660, h: 75 },
    { kind: 'fireTrap', x: 490, y: 532, w: 42, h: 28 },
  ],
  switches: [
    { id: 'l5-sw1', x: 750, y: 454, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 11: Level 6 - Frozen Kingdom
LEVEL_DEFS.push({
  id: 6,
  name: 'Frozen Kingdom',
  theme: 'ice',
  sky: ['#162d47', '#427aa1'],
  timeLimit: 130,
  spawn: { x: 70, y: 520 },
  hint: 'Slippery ice platforms! Watch your momentum and smash frozen barriers.',
  platforms: [
    { x: 0, y: 610, w: 340, h: 120, color: '#6ba8c9', ice: true },
    { x: 400, y: 520, w: 220, h: 24, color: '#8ac6e3', ice: true },
    { x: 680, y: 460, w: 220, h: 24, color: '#8ac6e3', ice: true },
    { x: 950, y: 610, w: 330, h: 120, color: '#6ba8c9', ice: true },
  ],
  obstacles: [
    { id: 'l6-i1', x: 490, y: 450, w: 50, h: 70, hp: 35, maxHp: 35, kind: 'ice', points: 90 },
    { id: 'l6-i2', x: 1010, y: 540, w: 50, h: 70, hp: 35, maxHp: 35, kind: 'ice', points: 90 },
  ],
  enemies: [
    { kind: 'frost', x: 440, y: 458, minX: 400, maxX: 570 },
    { kind: 'frost', x: 1060, y: 548, minX: 980, maxX: 1140 },
  ],
  hazards: [
    { kind: 'fallingRock', x: 580, y: 40, w: 34, h: 34, speed: 230, baseY: 40, ice: true },
    { kind: 'pit', x: 340, y: 690, w: 610, h: 40 },
  ],
  switches: [
    { id: 'l6-sw1', x: 820, y: 414, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 12: Level 7 - Shadow Arena
LEVEL_DEFS.push({
  id: 7,
  name: 'Shadow Arena',
  theme: 'shadow',
  sky: ['#09070f', '#1f1630'],
  timeLimit: 115,
  spawn: { x: 70, y: 520 },
  hint: 'Defeat the shadow creatures and find both hidden switches!',
  platforms: [
    { x: 0, y: 610, w: 1280, h: 120, color: '#241c33' },
    { x: 240, y: 480, w: 180, h: 22, color: '#392c52' },
    { x: 540, y: 410, w: 200, h: 22, color: '#392c52' },
    { x: 860, y: 480, w: 180, h: 22, color: '#392c52' },
  ],
  obstacles: [
    { id: 'l7-c1', x: 310, y: 560, w: 50, h: 50, hp: 30, maxHp: 30, kind: 'crate', points: 60 },
    { id: 'l7-c2', x: 920, y: 560, w: 50, h: 50, hp: 30, maxHp: 30, kind: 'crate', points: 60 },
  ],
  enemies: [
    { kind: 'shadow', x: 420, y: 548, minX: 250, maxX: 620 },
    { kind: 'shadow', x: 740, y: 548, minX: 540, maxX: 980 },
    { kind: 'warrior', x: 600, y: 346, minX: 540, maxX: 700 },
  ],
  hazards: [
    { kind: 'spikes', x: 480, y: 590, w: 90, h: 20 },
    { kind: 'spikes', x: 760, y: 590, w: 90, h: 20 },
  ],
  switches: [
    { id: 'l7-sw1', x: 290, y: 434, w: 34, h: 46, activated: false },
    { id: 'l7-sw2', x: 930, y: 434, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 13: Level 8 - Mechanical Dungeon
LEVEL_DEFS.push({
  id: 8,
  name: 'Mechanical Dungeon',
  theme: 'mechanical',
  sky: ['#1b1f26', '#333b47'],
  timeLimit: 135,
  spawn: { x: 70, y: 520 },
  hint: 'Time your jumps past moving machinery and smash reinforced barriers!',
  platforms: [
    { x: 0, y: 610, w: 300, h: 120, color: '#454e5c' },
    { x: 340, y: 520, w: 180, h: 24, color: '#5c6678', moving: true, minX: 320, maxX: 460, speed: 95, dir: 1 },
    { x: 600, y: 460, w: 200, h: 24, color: '#5c6678' },
    { x: 900, y: 610, w: 380, h: 120, color: '#454e5c' },
  ],
  obstacles: [
    { id: 'l8-m1', x: 660, y: 380, w: 56, h: 80, hp: 90, maxHp: 90, kind: 'reinforced', points: 150 },
    { id: 'l8-m2', x: 970, y: 530, w: 56, h: 80, hp: 90, maxHp: 90, kind: 'reinforced', points: 150 },
  ],
  enemies: [
    { kind: 'mech', x: 720, y: 394, minX: 600, maxX: 760 },
    { kind: 'mech', x: 1050, y: 544, minX: 960, maxX: 1140 },
  ],
  hazards: [
    { kind: 'crusher', x: 430, y: 200, w: 72, h: 48, minY: 160, maxY: 460, speed: 150, dir: 1 },
    { kind: 'pit', x: 300, y: 690, w: 600, h: 40 },
  ],
  switches: [
    { id: 'l8-sw1', x: 200, y: 564, w: 34, h: 46, activated: false },
    { id: 'l8-sw2', x: 760, y: 414, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 14: Level 9 - Dragon's Stronghold
LEVEL_DEFS.push({
  id: 9,
  name: "Dragon's Stronghold",
  theme: 'dragon',
  sky: ['#260a0a', '#591616'],
  timeLimit: 150,
  spawn: { x: 60, y: 520 },
  hint: 'Activate all 3 stronghold switches and defeat the guards to reach the Champion!',
  platforms: [
    { x: 0, y: 610, w: 280, h: 120, color: '#402626' },
    { x: 320, y: 540, w: 160, h: 24, color: '#5c3434', collapsing: true },
    { x: 540, y: 470, w: 200, h: 24, color: '#5c3434' },
    { x: 800, y: 540, w: 150, h: 24, color: '#5c3434', collapsing: true },
    { x: 980, y: 610, w: 300, h: 120, color: '#402626' },
    { x: 540, y: 310, w: 200, h: 24, color: '#733f3f' },
  ],
  obstacles: [
    { id: 'l9-m1', x: 600, y: 390, w: 54, h: 80, hp: 90, maxHp: 90, kind: 'reinforced', points: 160 },
    { id: 'l9-r1', x: 1020, y: 530, w: 54, h: 80, hp: 70, maxHp: 70, kind: 'stone', points: 110 },
  ],
  enemies: [
    { kind: 'armored', x: 660, y: 402, minX: 540, maxX: 710 },
    { kind: 'fire', x: 1080, y: 548, minX: 990, maxX: 1150 },
    { kind: 'guardian', x: 580, y: 244, minX: 540, maxX: 700 },
  ],
  hazards: [
    { kind: 'lava', x: 280, y: 645, w: 700, h: 75 },
    { kind: 'fireTrap', x: 200, y: 582, w: 46, h: 28 },
  ],
  switches: [
    { id: 'l9-sw1', x: 140, y: 564, w: 34, h: 46, activated: false },
    { id: 'l9-sw2', x: 620, y: 264, w: 34, h: 46, activated: false },
    { id: 'l9-sw3', x: 1100, y: 564, w: 34, h: 46, activated: false },
  ],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true, requiresSwitches: true },
});

// Phase 15: Level 10 - Final Hammer Champion
LEVEL_DEFS.push({
  id: 10,
  name: 'Final Hammer Champion',
  theme: 'boss',
  sky: ['#14081a', '#3d1238'],
  timeLimit: 180,
  spawn: { x: 110, y: 520 },
  hint: 'FINAL BOSS: Defeat the Hammer Champion! Use Heavy Smash [K] when he pauses.',
  platforms: [
    { x: 0, y: 610, w: 1280, h: 120, color: '#33223b' },
    { x: 180, y: 470, w: 180, h: 22, color: '#4f355c' },
    { x: 550, y: 390, w: 180, h: 22, color: '#4f355c' },
    { x: 920, y: 470, w: 180, h: 22, color: '#4f355c' },
  ],
  obstacles: [
    { id: 'l10-b1', x: 420, y: 540, w: 50, h: 70, hp: 60, maxHp: 60, kind: 'stone', points: 100 },
    { id: 'l10-b2', x: 810, y: 540, w: 50, h: 70, hp: 60, maxHp: 60, kind: 'stone', points: 100 },
  ],
  enemies: [
    { kind: 'boss', x: 900, y: 494, minX: 160, maxX: 1120 },
  ],
  hazards: [
    { kind: 'spikes', x: 595, y: 590, w: 90, h: 20 },
  ],
  switches: [],
  gate: { x: 1170, y: 500, w: 68, h: 110, requiresEnemies: true },
});

function getLevelCount() {
  return LEVEL_DEFS.length;
}

function getLevelById(id) {
  return LEVEL_DEFS.find((l) => l.id === id) || LEVEL_DEFS[0];
}


// === js/player.js ===
class Player {
  constructor(x = 120, y = 480) {
    this.x = x;
    this.y = y;
    this.w = 40;
    this.h = 64;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.health = 100;
    this.maxHealth = 100;
    this.energy = 100;
    this.maxEnergy = 100;
    this.invuln = 0;
    this.walkCycle = 0;
    this.onIce = false;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.health = this.maxHealth;
    this.energy = this.maxEnergy;
    this.invuln = 0;
    this.onIce = false;
  }

  update(dt, input, platforms, worldWidth = 1280, worldHeight = 720) {
    const accel = this.onIce ? 620 : 2100;
    const maxSpeed = this.onIce ? 360 : 300;
    const drag = this.onIce ? 0.985 : 0.80;
    const gravity = 1550;
    const jumpPower = -620;

    if (input.left) {
      this.vx -= accel * dt;
      this.facing = -1;
    } else if (input.right) {
      this.vx += accel * dt;
      this.facing = 1;
    } else if (this.onGround) {
      this.vx *= Math.pow(drag, dt * 60);
      if (Math.abs(this.vx) < 4) this.vx = 0;
    }

    this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));

    if (input.jump && this.onGround) {
      this.vy = jumpPower;
      this.onGround = false;
      input.jump = false;
    }

    this.vy += gravity * dt;
    if (this.vy > 900) this.vy = 900;

    // Horizontal move & collision
    this.x += this.vx * dt;
    this.x = Math.max(0, Math.min(worldWidth - this.w, this.x));

    // Vertical move & collision
    this.y += this.vy * dt;
    this.onGround = false;
    this.onIce = false;

    for (const p of platforms) {
      if (p.broken || p.collapsed) continue;
      const overlapX = this.x + this.w > p.x && this.x < p.x + p.w;
      if (!overlapX) continue;
      const prevBottom = this.y + this.h - this.vy * dt;
      if (this.vy >= 0 && prevBottom <= p.y + 14 && this.y + this.h >= p.y) {
        this.y = p.y - this.h;
        this.vy = 0;
        this.onGround = true;
        this.onIce = Boolean(p.ice);
        if (p.moving && p.vx) {
          this.x += p.vx * dt;
        }
        if (p.collapsing && !p.collapseTimer) {
          p.collapseTimer = 0.01;
        }
      }
    }

    if (this.y > worldHeight + 80) {
      this.health = 0;
    }

    if (this.invuln > 0) this.invuln -= dt;
    this.energy = Math.min(this.maxEnergy, this.energy + dt * 10);

    if (Math.abs(this.vx) > 20 && this.onGround) {
      this.walkCycle += dt * 10;
    } else {
      this.walkCycle = 0;
    }
  }

  takeDamage(amount, knockbackX = 0) {
    if (this.invuln > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invuln = 0.65;
    this.vx = knockbackX;
    this.vy = -260;
    return true;
  }

  draw(ctx) {
    if (this.invuln > 0 && Math.floor(this.invuln * 16) % 2 === 0) return;

    const cx = this.x + this.w / 2;
    const cy = this.y;
    const legSwing = Math.sin(this.walkCycle) * 7;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(this.facing, 1);

    // Cape
    ctx.fillStyle = '#9e2a2b';
    ctx.beginPath();
    ctx.moveTo(-8, 18);
    ctx.lineTo(-26 - Math.abs(legSwing) * 0.6, 56);
    ctx.lineTo(4, 52);
    ctx.closePath();
    ctx.fill();

    // Legs
    ctx.fillStyle = '#3d4452';
    ctx.fillRect(-10 + legSwing, 44, 9, 20);
    ctx.fillRect(1 - legSwing, 44, 9, 20);

    // Torso
    ctx.fillStyle = '#5c677d';
    ctx.fillRect(-13, 16, 26, 30);
    ctx.fillStyle = '#f5b942';
    ctx.fillRect(-13, 30, 26, 5);

    // Head/Helmet
    ctx.fillStyle = '#8c96a8';
    ctx.beginPath();
    ctx.arc(0, 8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(2, 5, 9, 4);

    ctx.restore();
  }
}


// === js/hammer.js ===
class Hammer {
  constructor() {
    this.angle = -1.1; // relative to facing direction
    this.angularVel = 0;
    this.inertia = 1.0;
    this.length = 82;
    this.headW = 46;
    this.headH = 26;
    this.swinging = false;
    this.swingType = 'normal'; // 'normal' | 'heavy'
    this.swingTimer = 0;
    this.cooldown = 0;
    this.hitIds = new Set();
  }

  startSwing(type = 'normal', player) {
    if (this.cooldown > 0 || this.swinging) return false;
    if (type === 'heavy') {
      if (player.energy < 25) return false;
      player.energy -= 25;
      this.swingType = 'heavy';
      this.swingTimer = 0.42;
      this.cooldown = 0.55;
      this.angle = -2.35;
      this.angularVel = 15.5 / this.inertia;
    } else {
      this.swingType = 'normal';
      this.swingTimer = 0.26;
      this.cooldown = 0.30;
      this.angle = -1.85;
      this.angularVel = 12.0 / this.inertia;
    }
    this.swinging = true;
    this.hitIds.clear();
    return true;
  }

  update(dt, player) {
    if (this.cooldown > 0) this.cooldown -= dt;

    if (this.swinging) {
      const accel = this.swingType === 'heavy' ? 18 : 10;
      this.angularVel += accel * dt;
      this.angle += this.angularVel * dt;
      this.swingTimer -= dt;
      if (this.swingTimer <= 0 || this.angle >= 1.25) {
        this.swinging = false;
        this.angularVel *= 0.2;
      }
    } else {
      // Smooth spring return with momentum/inertia
      const restAngle = -1.05 + Math.sin(player.walkCycle) * 0.08;
      const diff = restAngle - this.angle;
      this.angularVel += diff * 18 * dt;
      this.angularVel *= Math.pow(0.76, dt * 60);
      this.angle += this.angularVel * dt;
    }
  }

  getPivot(player) {
    return {
      x: player.x + player.w / 2 + player.facing * 8,
      y: player.y + 28,
    };
  }

  getHeadCenter(player) {
    const pivot = this.getPivot(player);
    const worldAngle = player.facing === 1 ? this.angle : Math.PI - this.angle;
    return {
      x: pivot.x + Math.cos(worldAngle) * this.length,
      y: pivot.y + Math.sin(worldAngle) * this.length,
      angle: worldAngle,
    };
  }

  getHitbox(player) {
    const head = this.getHeadCenter(player);
    const size = this.swingType === 'heavy' ? 68 : 54;
    return {
      x: head.x - size / 2,
      y: head.y - size / 2,
      w: size,
      h: size,
    };
  }

  getDamage() {
    return this.swingType === 'heavy' ? 50 : 25;
  }

  getKnockback() {
    return this.swingType === 'heavy' ? 420 : 240;
  }

  draw(ctx, player) {
    const pivot = this.getPivot(player);
    const worldAngle = player.facing === 1 ? this.angle : Math.PI - this.angle;

    ctx.save();
    ctx.translate(pivot.x, pivot.y);
    ctx.rotate(worldAngle);

    // Swing trail
    if (this.swinging) {
      ctx.fillStyle = this.swingType === 'heavy'
        ? 'rgba(232, 93, 42, 0.35)'
        : 'rgba(245, 185, 66, 0.25)';
      ctx.beginPath();
      ctx.arc(this.length - 10, 0, this.swingType === 'heavy' ? 46 : 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Handle
    ctx.fillStyle = '#6f4518';
    ctx.fillRect(0, -4, this.length - 6, 8);

    // Hammer head
    ctx.fillStyle = this.swingType === 'heavy' && this.swinging ? '#e85d2a' : '#a0aab8';
    ctx.fillRect(this.length - 18, -this.headW / 2, this.headH, this.headW);

    // Gold trim
    ctx.fillStyle = '#f5b942';
    ctx.fillRect(this.length - 18, -this.headW / 2, 5, this.headW);
    ctx.fillRect(this.length + 3, -this.headW / 2, 5, this.headW);

    ctx.restore();
  }
}


// === js/enemies.js ===
const ENEMY_SPECS = {
  grunt:    { w: 40, h: 60, hp: 50,  speed: 85,  dmg: 10, color: '#8f4f4f', points: 100 },
  warrior:  { w: 44, h: 64, hp: 75,  speed: 110, dmg: 14, color: '#b55239', points: 150 },
  guardian: { w: 48, h: 66, hp: 100, speed: 95,  dmg: 16, color: '#3b82f6', points: 200 },
  armored:  { w: 50, h: 68, hp: 130, speed: 80,  dmg: 18, color: '#6b7280', points: 220 },
  fire:     { w: 44, h: 62, hp: 90,  speed: 125, dmg: 18, color: '#ef4444', points: 200 },
  frost:    { w: 44, h: 62, hp: 95,  speed: 115, dmg: 16, color: '#38bdf8', points: 200 },
  shadow:   { w: 42, h: 62, hp: 85,  speed: 150, dmg: 17, color: '#7c3aed', points: 230 },
  mech:     { w: 52, h: 66, hp: 145, speed: 95,  dmg: 20, color: '#94a3b8', points: 260 },
  boss:     { w: 86, h: 116, hp: 480, speed: 135, dmg: 24, color: '#d97706', points: 1500 },
};

let enemyIdCounter = 1;

class Enemy {
  constructor(def) {
    const spec = ENEMY_SPECS[def.kind] || ENEMY_SPECS.grunt;
    this.id = `e-${enemyIdCounter++}`;
    this.kind = def.kind;
    this.x = def.x;
    this.y = def.y;
    this.w = spec.w;
    this.h = spec.h;
    this.hp = spec.hp;
    this.maxHp = spec.hp;
    this.speed = spec.speed;
    this.dmg = spec.dmg;
    this.color = spec.color;
    this.points = spec.points;
    this.minX = def.minX ?? def.x - 100;
    this.maxX = def.maxX ?? def.x + 100;
    this.dir = 1;
    this.vx = 0;
    this.hitFlash = 0;
    this.dead = false;
    this.deathTimer = 0;
    this.attackTimer = 0;
    this.vulnerable = false;
    this.phaseTimer = 0;
  }

  takeDamage(amount, knockbackX = 0, isHeavy = false) {
    if (this.dead) return false;
    const mult = this.kind === 'boss' && this.vulnerable ? 1.5 : 1;
    this.hp -= Math.round(amount * mult);
    this.hitFlash = 0.16;
    this.vx = this.kind === 'boss' ? knockbackX * 0.25 : knockbackX * (isHeavy ? 1 : 0.6);
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      this.deathTimer = 0.35;
      return true;
    }
    return false;
  }

  update(dt, player) {
    if (this.dead) {
      if (this.deathTimer > 0) this.deathTimer -= dt;
      return;
    }
    if (this.hitFlash > 0) this.hitFlash -= dt;

    if (this.kind === 'boss') {
      this.phaseTimer += dt;
      const cycle = this.phaseTimer % 6;
      if (cycle < 3.5) {
        this.vulnerable = false;
        const targetDir = player.x > this.x ? 1 : -1;
        this.dir = targetDir;
        this.x += targetDir * this.speed * dt;
      } else {
        // Vulnerable recovery window after heavy slam
        this.vulnerable = true;
      }
      this.x = Math.max(this.minX, Math.min(this.maxX, this.x));
    } else {
      this.x += this.dir * this.speed * dt;
      if (this.x < this.minX) { this.x = this.minX; this.dir = 1; }
      if (this.x > this.maxX) { this.x = this.maxX; this.dir = -1; }
    }

    if (Math.abs(this.vx) > 2) {
      this.x += this.vx * dt;
      this.vx *= Math.pow(0.82, dt * 60);
      this.x = Math.max(this.minX - 40, Math.min(this.maxX + 40, this.x));
    }
  }

  draw(ctx) {
    if (this.dead && this.deathTimer <= 0) return;
    ctx.save();
    if (this.dead) {
      ctx.globalAlpha = Math.max(0, this.deathTimer / 0.35);
    }

    ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // Eyes / visor
    ctx.fillStyle = this.vulnerable ? '#38bdf8' : '#fef08a';
    const eyeY = this.y + 16;
    const eyeX = this.dir === 1 ? this.x + this.w - 16 : this.x + 6;
    ctx.fillRect(eyeX, eyeY, 10, 5);

    // Boss crown / hammer silhouette
    if (this.kind === 'boss') {
      ctx.fillStyle = '#f5b942';
      ctx.fillRect(this.x + 12, this.y - 12, this.w - 24, 12);
      if (this.vulnerable) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.strokeRect(this.x - 4, this.y - 4, this.w + 8, this.h + 8);
      }
    }

    // Mini health bar
    if (!this.dead && this.hp < this.maxHp) {
      const bw = Math.max(this.w, 46);
      const bx = this.x + (this.w - bw) / 2;
      const by = this.y - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(bx, by, bw, 6);
      ctx.fillStyle = this.kind === 'boss' ? '#f59e0b' : '#ef4444';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), 6);
    }

    ctx.restore();
  }
}


// === js/combat.js ===
function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function resolveHammerCombat(hammer, player, enemies, obstacles, callbacks = {}) {
  if (!hammer.swinging) return;

  const box = hammer.getHitbox(player);
  const damage = hammer.getDamage();
  const knockback = hammer.getKnockback();

  // Check enemies
  for (const enemy of enemies) {
    if (enemy.dead || hammer.hitIds.has(enemy.id)) continue;
    if (rectsOverlap(box, enemy)) {
      hammer.hitIds.add(enemy.id);
      const kbDir = enemy.x + enemy.w / 2 >= player.x + player.w / 2 ? 1 : -1;
      const killed = enemy.takeDamage(damage, kbDir * knockback, hammer.swingType === 'heavy');
      if (callbacks.onEnemyHit) {
        callbacks.onEnemyHit(enemy, damage, killed, hammer.swingType === 'heavy');
      }
    }
  }

  // Check destructible obstacles
  for (const obs of obstacles) {
    if (obs.broken || hammer.hitIds.has(obs.id)) continue;
    if (rectsOverlap(box, obs)) {
      hammer.hitIds.add(obs.id);
      const requiresHeavy = obs.kind === 'metal' || obs.kind === 'reinforced';
      const effectiveDmg = requiresHeavy && hammer.swingType !== 'heavy' ? Math.floor(damage * 0.35) : damage;
      obs.hp -= effectiveDmg;
      if (obs.hp <= 0) {
        obs.broken = true;
        if (callbacks.onObstacleBreak) callbacks.onObstacleBreak(obs);
      } else if (callbacks.onObstacleHit) {
        callbacks.onObstacleHit(obs, effectiveDmg);
      }
    }
  }
}


// === js/hud.js ===
function drawHUD(ctx, width, data) {
  const {
    player,
    score,
    timeLeft,
    level,
    enemiesLeft,
    switchesLeft,
    boss,
  } = data;

  ctx.save();
  // Top translucent HUD bar
  ctx.fillStyle = 'rgba(15, 10, 24, 0.72)';
  ctx.fillRect(0, 0, width, 64);
  ctx.strokeStyle = 'rgba(245, 185, 66, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(width, 64);
  ctx.stroke();

  // Health bar
  ctx.fillStyle = '#d4c8e0';
  ctx.font = 'bold 12px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`HP ${Math.ceil(player.health)}/${player.maxHealth}`, 20, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(20, 28, 190, 14);
  ctx.fillStyle = player.health > 30 ? '#ef4444' : '#f97316';
  ctx.fillRect(20, 28, 190 * (player.health / player.maxHealth), 14);

  // Energy bar
  ctx.fillStyle = '#d4c8e0';
  ctx.fillText(`ENERGY ${Math.ceil(player.energy)}%`, 230, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(230, 28, 150, 14);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(230, 28, 150 * (player.energy / player.maxEnergy), 14);

  // Level info (center)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5b942';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`LEVEL ${level.id}: ${level.name.toUpperCase()}`, width / 2, 28);
  ctx.fillStyle = '#e2dce9';
  ctx.font = '12px Segoe UI, sans-serif';
  const swText = switchesLeft > 0 ? `  â€¢  Switches: ${switchesLeft}` : '';
  ctx.fillText(`Enemies: ${enemiesLeft}${swText}`, width / 2, 48);

  // Score & Timer (right)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 16px Segoe UI, sans-serif';
  ctx.fillText(`SCORE: ${score}`, width - 160, 38);

  const secs = Math.max(0, Math.ceil(timeLeft));
  ctx.fillStyle = secs <= 20 ? '#ef4444' : '#f3efe6';
  ctx.fillText(`TIME: ${secs}s`, width - 24, 38);

  // Hint banner at bottom
  if (level.hint) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 10, 24, 0.55)';
    ctx.fillRect(240, 682, width - 480, 28);
    ctx.fillStyle = '#f5e6c8';
    ctx.font = '13px Segoe UI, sans-serif';
    ctx.fillText(level.hint, width / 2, 700);
  }

  // Boss health bar
  if (boss && !boss.dead) {
    const bw = 540;
    const bx = (width - bw) / 2;
    const by = 82;
    ctx.fillStyle = 'rgba(15, 10, 24, 0.8)';
    ctx.fillRect(bx - 12, by - 18, bw + 24, 44);
    ctx.fillStyle = '#f5b942';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      boss.vulnerable ? 'HAMMER CHAMPION â€” VULNERABLE!' : 'HAMMER CHAMPION',
      width / 2,
      by - 3,
    );
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(bx, by + 4, bw, 14);
    ctx.fillStyle = boss.vulnerable ? '#38bdf8' : '#d97706';
    ctx.fillRect(bx, by + 4, bw * (boss.hp / boss.maxHp), 14);
  }

  ctx.restore();
}


// === js/menu.js ===
class MenuManager {
  constructor(overlay, callbacks) {
    this.overlay = overlay;
    this.callbacks = callbacks;
    this.soundEnabled = true;
    this.mode = 'menu'; // 'menu' | 'levels' | 'howto' | 'playing'
  }

  renderMenu(unlockedLevels = 1, highScores = {}) {
    this.mode = 'menu';
    this.overlay.innerHTML = `
      <div class="menu-screen">
        <div class="menu-card">
          <div class="menu-crest">âš’</div>
          <h2 class="menu-title">HAMMER TIME</h2>
          <p class="menu-subtitle">Forge Your Legend Across 10 Realms</p>
          <div class="menu-buttons">
            <button class="btn btn-primary" data-action="play">Play Game</button>
            <button class="btn" data-action="levels">Level Selection</button>
            <button class="btn" data-action="howto">How to Play</button>
            <button class="btn" data-action="sound">Sound: ${this.soundEnabled ? 'ON' : 'OFF'}</button>
          </div>
          <div class="menu-meta">Unlocked: ${unlockedLevels}/10 &bull; Total Best: ${Object.values(highScores).reduce((a, b) => a + b, 0)}</div>
        </div>
      </div>
    `;
    this._bindButtons();
  }

  renderLevelSelect(levels, unlockedLevels, highScores = {}) {
    this.mode = 'levels';
    const items = levels.map((lvl, idx) => {
      const num = idx + 1;
      const locked = num > unlockedLevels;
      const best = highScores[num] || 0;
      return `
        <button class="level-tile ${locked ? 'locked' : ''}" data-level="${num}" ${locked ? 'disabled' : ''}>
          <span class="lvl-num">${num}</span>
          <span class="lvl-name">${lvl.name}</span>
          <span class="lvl-score">${locked ? 'Locked' : `Best: ${best}`}</span>
        </button>
      `;
    }).join('');

    this.overlay.innerHTML = `
      <div class="menu-screen">
        <div class="menu-card wide">
          <h2 class="menu-title small">SELECT REALM</h2>
          <div class="level-grid">${items}</div>
          <button class="btn" data-action="back">Back to Menu</button>
        </div>
      </div>
    `;
    this._bindButtons();
    this.overlay.querySelectorAll('[data-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const levelNum = Number(btn.dataset.level);
        if (this.callbacks.onSelectLevel) this.callbacks.onSelectLevel(levelNum);
      });
    });
  }

  renderHowToPlay() {
    this.mode = 'howto';
    this.overlay.innerHTML = `
      <div class="menu-screen">
        <div class="menu-card">
          <h2 class="menu-title small">HOW TO PLAY</h2>
          <ul class="howto-list">
            <li><strong>A / D</strong> or <strong>Arrow Keys</strong> â€” Move warrior</li>
            <li><strong>W / Space / Up</strong> â€” Jump</li>
            <li><strong>J / Left Click</strong> â€” Normal Hammer Swing</li>
            <li><strong>K / Right Click</strong> â€” Heavy Smash (uses energy)</li>
            <li><strong>E</strong> â€” Activate switches &amp; exit gates</li>
            <li>Smash crates, barriers, crystals, and enemies to earn points and unlock the exit!</li>
          </ul>
          <button class="btn btn-primary" data-action="back">Back to Menu</button>
        </div>
      </div>
    `;
    this._bindButtons();
  }

  clear() {
    this.mode = 'playing';
    this.overlay.innerHTML = '';
  }

  _bindButtons() {
    this.overlay.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'play' && this.callbacks.onPlay) this.callbacks.onPlay();
        if (action === 'levels' && this.callbacks.onLevels) this.callbacks.onLevels();
        if (action === 'howto' && this.callbacks.onHowTo) this.callbacks.onHowTo();
        if (action === 'sound' && this.callbacks.onToggleSound) {
          this.soundEnabled = this.callbacks.onToggleSound();
          btn.textContent = `Sound: ${this.soundEnabled ? 'ON' : 'OFF'}`;
        }
        if (action === 'back' && this.callbacks.onBack) this.callbacks.onBack();
      });
    });
  }
}

function drawMenuHero(ctx, width, height, elapsed) {
  const cx = width * 0.22;
  const cy = height * 0.72 + Math.sin(elapsed * 2.2) * 6;

  // Ambient glow
  const glow = ctx.createRadialGradient(cx, cy - 40, 10, cx, cy - 40, 150);
  glow.addColorStop(0, 'rgba(245, 185, 66, 0.28)');
  glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy - 40, 150, 0, Math.PI * 2);
  ctx.fill();

  // Cape
  ctx.fillStyle = '#9e2a2b';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 62);
  ctx.lineTo(cx - 48 - Math.sin(elapsed * 3) * 8, cy + 12);
  ctx.lineTo(cx + 8, cy + 8);
  ctx.closePath();
  ctx.fill();

  // Body armor
  ctx.fillStyle = '#5c677d';
  ctx.fillRect(cx - 18, cy - 60, 36, 52);
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(cx - 18, cy - 40, 36, 6);

  // Legs
  ctx.fillStyle = '#3d4452';
  ctx.fillRect(cx - 14, cy - 8, 11, 28);
  ctx.fillRect(cx + 3, cy - 8, 11, 28);

  // Helmet
  ctx.fillStyle = '#8c96a8';
  ctx.beginPath();
  ctx.arc(cx, cy - 76, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.fillRect(cx + 2, cy - 80, 12, 5);

  // Animated Hammer
  ctx.save();
  ctx.translate(cx + 12, cy - 42);
  ctx.rotate(-0.6 + Math.sin(elapsed * 2.5) * 0.22);
  ctx.fillStyle = '#6f4518';
  ctx.fillRect(-5, -90, 10, 105);
  ctx.fillStyle = '#a0aab8';
  ctx.fillRect(-30, -112, 60, 32);
  ctx.fillStyle = '#f5b942';
  ctx.fillRect(-30, -112, 60, 5);
  ctx.fillRect(-30, -85, 60, 5);
  ctx.restore();
}


// === js/main.js ===

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('ui-overlay');

const W = canvas.width;
const H = canvas.height;

const sound = new SoundEngine();
const fx = new EffectsManager();
const player = new Player();
const hammer = new Hammer();
let progress = loadProgress();

const input = { left: false, right: false, jump: false, interact: false };

const game = {
  mode: 'menu', // 'menu' | 'playing' | 'gameover' | 'victory'
  levelId: 1,
  level: null,
  platforms: [],
  obstacles: [],
  enemies: [],
  hazards: [],
  switches: [],
  gate: null,
  score: 0,
  timeLeft: 120,
  elapsed: 0,
  lastTime: 0,
};

const menu = new MenuManager(overlay, {
  onPlay: () => startLevel(progress.unlockedLevels || 1),
  onLevels: () => menu.renderLevelSelect(LEVEL_DEFS, progress.unlockedLevels, progress.highScores),
  onHowTo: () => menu.renderHowToPlay(),
  onToggleSound: () => sound.toggle(),
  onBack: () => {
    game.mode = 'menu';
    menu.renderMenu(progress.unlockedLevels, progress.highScores);
  },
  onSelectLevel: (id) => startLevel(id),
});

menu.renderMenu(progress.unlockedLevels, progress.highScores);

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function startLevel(id) {
  const def = getLevelById(id);
  game.levelId = def.id;
  game.level = def;
  game.platforms = clone(def.platforms);
  game.obstacles = clone(def.obstacles).map((o) => ({ ...o, broken: false }));
  game.enemies = def.enemies.map((e) => new Enemy(e));
  game.hazards = clone(def.hazards);
  game.switches = clone(def.switches);
  game.gate = clone(def.gate);
  game.score = 0;
  game.timeLeft = def.timeLimit;
  game.mode = 'playing';

  player.reset(def.spawn.x, def.spawn.y);
  fx.particles = [];
  menu.clear();
}

function showEndScreen(type, title, message) {
  game.mode = type;
  const hasNext = type === 'victory' && game.levelId < getLevelCount();
  overlay.innerHTML = `
    <div class="menu-screen">
      <div class="menu-card">
        <h2 class="menu-title small">${title}</h2>
        <p class="menu-subtitle">${message}</p>
        <p class="menu-meta" style="margin-bottom:18px;">Score: <strong style="color:#ffe08a;">${game.score}</strong></p>
        <div class="menu-buttons">
          ${hasNext ? '<button class="btn btn-primary" data-end="next">Next Level</button>' : ''}
          <button class="btn ${hasNext ? '' : 'btn-primary'}" data-end="retry">Retry Level</button>
          <button class="btn" data-end="menu">Main Menu</button>
        </div>
      </div>
    </div>
  `;
  overlay.querySelectorAll('[data-end]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.end;
      if (action === 'next') startLevel(game.levelId + 1);
      if (action === 'retry') startLevel(game.levelId);
      if (action === 'menu') {
        game.mode = 'menu';
        menu.renderMenu(progress.unlockedLevels, progress.highScores);
      }
    });
  });
}

// Keyboard & mouse controls
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (game.mode === 'playing') {
      input.jump = true;
      sound.jump();
    }
    e.preventDefault();
  }
  if (e.code === 'KeyJ' && game.mode === 'playing') {
    if (hammer.startSwing('normal', player)) sound.swing(false);
  }
  if (e.code === 'KeyK' && game.mode === 'playing') {
    if (hammer.startSwing('heavy', player)) sound.swing(true);
  }
  if (e.code === 'KeyE' && game.mode === 'playing') {
    input.interact = true;
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
  if (e.code === 'KeyE') input.interact = false;
});

canvas.addEventListener('mousedown', (e) => {
  if (game.mode !== 'playing') return;
  if (e.button === 0 && hammer.startSwing('normal', player)) sound.swing(false);
  if (e.button === 2 && hammer.startSwing('heavy', player)) sound.swing(true);
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function updatePlatforms(dt) {
  for (const p of game.platforms) {
    if (p.moving) {
      p.vx = p.speed * p.dir;
      p.x += p.vx * dt;
      if (p.x < p.minX) { p.x = p.minX; p.dir = 1; }
      if (p.x > p.maxX) { p.x = p.maxX; p.dir = -1; }
    }
    if (p.collapsing && p.collapseTimer) {
      p.collapseTimer += dt;
      if (p.collapseTimer > 0.85) {
        p.collapsed = true;
      }
    }
  }
}

function updateHazards(dt) {
  for (const h of game.hazards) {
    if (h.kind === 'fallingRock') {
      h.y += h.speed * dt;
      if (h.y > H + 40) h.y = h.baseY ?? 40;
    } else if (h.kind === 'crusher') {
      h.y += h.speed * h.dir * dt;
      if (h.y > h.maxY) { h.y = h.maxY; h.dir = -1; }
      if (h.y < h.minY) { h.y = h.minY; h.dir = 1; }
    }

    if (rectsOverlap(player, h)) {
      if (h.kind === 'lava' || h.kind === 'pit') {
        player.takeDamage(100, 0);
        sound.hurt();
      } else {
        const hit = player.takeDamage(16, player.facing * -220);
        if (hit) {
          sound.hurt();
          fx.addShake(8, 0.2);
          fx.spawnBurst(player.x + player.w / 2, player.y + player.h / 2, '#ef4444', 10);
        }
      }
    }
  }
}

function updateInteractions() {
  const enemiesLeft = game.enemies.filter((e) => !e.dead).length;
  const switchesLeft = game.switches.filter((s) => !s.activated).length;

  for (const sw of game.switches) {
    if (!sw.activated && rectsOverlap(player, sw) && input.interact) {
      sw.activated = true;
      game.score += 120;
      sound.switchOn();
      fx.spawnBurst(sw.x + sw.w / 2, sw.y + sw.h / 2, '#38bdf8', 16);
    }
  }

  const gateOpen =
    (!game.gate.requiresEnemies || enemiesLeft === 0) &&
    (!game.gate.requiresSwitches || switchesLeft === 0);

  if (gateOpen && rectsOverlap(player, game.gate)) {
    const bonus = Math.ceil(game.timeLeft) * 5;
    game.score += bonus + (game.levelId === 10 ? 1000 : 250);
    progress = recordLevelCompletion(progress, game.levelId, game.score, getLevelCount());
    sound.victory();
    const msg = game.levelId === 10
      ? 'You defeated the Hammer Champion and conquered all 10 realms!'
      : `${game.level.name} cleared! Time bonus: +${bonus}`;
    showEndScreen('victory', game.levelId === 10 ? 'CHAMPION VICTORY!' : 'LEVEL COMPLETE', msg);
  }
}

function update(dt) {
  game.elapsed += dt;
  fx.update(dt);

  if (game.mode !== 'playing') return;

  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    showEndScreen('gameover', 'TIME UP', 'The realm claimed you before you reached the gate.');
    return;
  }

  updatePlatforms(dt);
  player.update(dt, input, game.platforms, W, H);
  hammer.update(dt, player);

  resolveHammerCombat(hammer, player, game.enemies, game.obstacles, {
    onEnemyHit: (enemy, dmg, killed, heavy) => {
      sound.hit(heavy);
      fx.addShake(heavy ? 10 : 5, heavy ? 0.22 : 0.12);
      fx.spawnBurst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, heavy ? '#f97316' : '#f5b942', heavy ? 18 : 10);
      if (killed) game.score += enemy.points;
    },
    onObstacleHit: (obs) => {
      sound.hit(false);
      fx.spawnBurst(obs.x + obs.w / 2, obs.y + obs.h / 2, '#d4c8e0', 6);
    },
    onObstacleBreak: (obs) => {
      sound.breakObstacle();
      fx.addShake(6, 0.14);
      const col = obs.kind === 'crystal' ? '#38bdf8' : obs.kind === 'ice' ? '#bae6fd' : '#c29b61';
      fx.spawnBurst(obs.x + obs.w / 2, obs.y + obs.h / 2, col, 16);
      game.score += obs.points || 50;
    },
  });

  for (const enemy of game.enemies) {
    enemy.update(dt, player);
    if (!enemy.dead && rectsOverlap(player, enemy)) {
      const kb = player.x < enemy.x ? -260 : 260;
      const hit = player.takeDamage(enemy.dmg, kb);
      if (hit) {
        sound.hurt();
        fx.addShake(7, 0.18);
      }
    }
  }

  updateHazards(dt);
  updateInteractions();

  if (player.health <= 0) {
    showEndScreen('gameover', 'DEFEATED', 'Your warrior fell in battle. Rise and forge ahead!');
  }
}

function renderWorld() {
  const sky = game.level ? game.level.sky : ['#1c1528', '#2b1c2e'];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(1, sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (game.mode === 'menu') {
    drawMenuHero(ctx, W, H, game.elapsed);
    return;
  }

  ctx.save();
  fx.applyShake(ctx);

  // Platforms
  for (const p of game.platforms) {
    if (p.collapsed) continue;
    ctx.fillStyle = p.collapsing && p.collapseTimer ? '#b45309' : p.color;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    if (p.ice) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(p.x, p.y, p.w, 6);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(p.x, p.y, p.w, 4);
    }
  }

  // Hazards
  for (const h of game.hazards) {
    if (h.kind === 'lava') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(h.x, h.y, h.w, 10 + Math.sin(game.elapsed * 5) * 3);
    } else if (h.kind === 'pit') {
      ctx.fillStyle = '#09060d';
      ctx.fillRect(h.x, h.y, h.w, h.h);
    } else if (h.kind === 'spikes') {
      ctx.fillStyle = '#cbd5e1';
      for (let x = h.x; x < h.x + h.w; x += 15) {
        ctx.beginPath();
        ctx.moveTo(x, h.y + h.h);
        ctx.lineTo(x + 7.5, h.y);
        ctx.lineTo(x + 15, h.y + h.h);
        ctx.fill();
      }
    } else if (h.kind === 'fireTrap') {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(h.x, h.y - Math.abs(Math.sin(game.elapsed * 8)) * 18, h.w, h.h);
    } else if (h.kind === 'fallingRock') {
      ctx.fillStyle = h.ice ? '#bae6fd' : '#78716c';
      ctx.fillRect(h.x, h.y, h.w, h.h);
    } else if (h.kind === 'crusher') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(h.x, h.y + h.h - 8, h.w, 8);
    }
  }

  // Switches
  for (const sw of game.switches) {
    ctx.fillStyle = sw.activated ? '#22c55e' : '#eab308';
    ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
    ctx.fillStyle = '#111827';
    ctx.fillRect(sw.x + 8, sw.y + 8, sw.w - 16, 10);
  }

  // Exit Gate
  const enemiesLeft = game.enemies.filter((e) => !e.dead).length;
  const switchesLeft = game.switches.filter((s) => !s.activated).length;
  const gateOpen =
    (!game.gate.requiresEnemies || enemiesLeft === 0) &&
    (!game.gate.requiresSwitches || switchesLeft === 0);

  ctx.fillStyle = gateOpen ? '#22c55e' : '#7c2d12';
  ctx.fillRect(game.gate.x, game.gate.y, game.gate.w, game.gate.h);
  ctx.strokeStyle = gateOpen ? '#bbf7d0' : '#f5b942';
  ctx.lineWidth = 4;
  ctx.strokeRect(game.gate.x, game.gate.y, game.gate.w, game.gate.h);

  // Obstacles
  const obsColors = {
    crate: '#a16207',
    stone: '#78716c',
    metal: '#64748b',
    reinforced: '#334155',
    crystal: '#0ea5e9',
    ice: '#7dd3fc',
  };
  for (const obs of game.obstacles) {
    if (obs.broken) continue;
    ctx.fillStyle = obsColors[obs.kind] || '#78716c';
    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
  }

  // Enemies
  for (const enemy of game.enemies) enemy.draw(ctx);

  // Player & Hammer
  player.draw(ctx);
  hammer.draw(ctx, player);

  // Particles
  fx.draw(ctx);

  ctx.restore();

  // HUD
  const boss = game.enemies.find((e) => e.kind === 'boss') || null;
  drawHUD(ctx, W, {
    player,
    score: game.score,
    timeLeft: game.timeLeft,
    level: game.level,
    enemiesLeft,
    switchesLeft,
    boss,
  });
}

function loop(timestamp) {
  const dt = Math.min((timestamp - game.lastTime) / 1000 || 0, 0.05);
  game.lastTime = timestamp;
  update(dt);
  renderWorld();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

