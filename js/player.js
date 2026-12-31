export class Player {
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
