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

export function getLevelCount() {
  return LEVEL_DEFS.length;
}

export function getLevelById(id) {
  return LEVEL_DEFS.find((l) => l.id === id) || LEVEL_DEFS[0];
}
