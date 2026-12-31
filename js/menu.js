export class MenuManager {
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
          <div class="menu-crest">⚒</div>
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
            <li><strong>A / D</strong> or <strong>Arrow Keys</strong> — Move warrior</li>
            <li><strong>W / Space / Up</strong> — Jump</li>
            <li><strong>J / Left Click</strong> — Normal Hammer Swing</li>
            <li><strong>K / Right Click</strong> — Heavy Smash (uses energy)</li>
            <li><strong>E</strong> — Activate switches &amp; exit gates</li>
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

export function drawMenuHero(ctx, width, height, elapsed) {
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
