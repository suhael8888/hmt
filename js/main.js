import { MenuManager, drawMenuHero } from './menu.js';
import { Player } from './player.js';
import { Hammer } from './hammer.js';
import { Enemy } from './enemies.js';
import { resolveHammerCombat, rectsOverlap } from './combat.js';
import { LEVEL_DEFS, getLevelById, getLevelCount } from './levels.js';
import { drawHUD } from './hud.js';
import { loadProgress, recordLevelCompletion } from './storage.js';
import { SoundEngine } from './audio.js';
import { EffectsManager } from './effects.js';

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
