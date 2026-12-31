export function drawHUD(ctx, width, data) {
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
  const swText = switchesLeft > 0 ? `  •  Switches: ${switchesLeft}` : '';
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
      boss.vulnerable ? 'HAMMER CHAMPION — VULNERABLE!' : 'HAMMER CHAMPION',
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
