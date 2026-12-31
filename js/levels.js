export const LEVEL_DEFS = [];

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
  hint: 'Move: A/D • Jump: Space • Smash crates & enemies: J/K • Exit: E',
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

export function getLevelCount() {
  return LEVEL_DEFS.length;
}

export function getLevelById(id) {
  return LEVEL_DEFS.find((l) => l.id === id) || LEVEL_DEFS[0];
}
