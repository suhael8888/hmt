export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function resolveHammerCombat(hammer, player, enemies, obstacles, callbacks = {}) {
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
