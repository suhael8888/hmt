import { MenuManager, drawMenuHero } from './menu.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('ui-overlay');

const STATE = {
  width: canvas.width,
  height: canvas.height,
  lastTime: 0,
  elapsed: 0,
  mode: 'menu',
  unlockedLevels: 1,
  highScores: {},
};

const LEVEL_STUBS = [
  'Training Ground', 'Forge of Destruction', 'Crystal Cavern',
  'Collapsing Fortress', 'Volcanic Battlefield', 'Frozen Kingdom',
  'Shadow Arena', 'Mechanical Dungeon', "Dragon's Stronghold", 'Hammer Champion',
].map((name) => ({ name }));

const menu = new MenuManager(overlay, {
  onPlay: () => { STATE.mode = 'playing'; menu.clear(); },
  onLevels: () => menu.renderLevelSelect(LEVEL_STUBS, STATE.unlockedLevels, STATE.highScores),
  onHowTo: () => menu.renderHowToPlay(),
  onToggleSound: () => !menu.soundEnabled,
  onBack: () => menu.renderMenu(STATE.unlockedLevels, STATE.highScores),
  onSelectLevel: () => { STATE.mode = 'playing'; menu.clear(); },
});

menu.renderMenu(STATE.unlockedLevels, STATE.highScores);

function update(dt) {
  STATE.elapsed += dt;
}

function render() {
  const grad = ctx.createLinearGradient(0, 0, 0, STATE.height);
  grad.addColorStop(0, '#1c1528');
  grad.addColorStop(0.6, '#2b1c2e');
  grad.addColorStop(1, '#18101c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STATE.width, STATE.height);

  if (STATE.mode === 'menu') {
    drawMenuHero(ctx, STATE.width, STATE.height, STATE.elapsed);
  }
}

function loop(timestamp) {
  const dt = Math.min((timestamp - STATE.lastTime) / 1000 || 0, 0.05);
  STATE.lastTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
