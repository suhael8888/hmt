export class Hammer {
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
