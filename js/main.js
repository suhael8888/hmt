const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const STATE = {
  width: canvas.width,
  height: canvas.height,
  lastTime: 0,
  elapsed: 0,
};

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

  ctx.fillStyle = '#f5b942';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAMMER TIME', STATE.width / 2, STATE.height / 2 - 20);

  ctx.fillStyle = '#d4c8e0';
  ctx.font = '20px Segoe UI, sans-serif';
  ctx.fillText('Phase 1 — Engine Initialized', STATE.width / 2, STATE.height / 2 + 28);
}

function loop(timestamp) {
  const dt = Math.min((timestamp - STATE.lastTime) / 1000 || 0, 0.05);
  STATE.lastTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
