const ENEMY_SPECS = {
  grunt:    { w: 40, h: 60, hp: 50,  speed: 85,  dmg: 10, color: '#8f4f4f', points: 100 },
  warrior:  { w: 44, h: 64, hp: 75,  speed: 110, dmg: 14, color: '#b55239', points: 150 },
  guardian: { w: 48, h: 66, hp: 100, speed: 95,  dmg: 16, color: '#3b82f6', points: 200 },
  armored:  { w: 50, h: 68, hp: 130, speed: 80,  dmg: 18, color: '#6b7280', points: 220 },
  fire:     { w: 44, h: 62, hp: 90,  speed: 125, dmg: 18, color: '#ef4444', points: 200 },
  frost:    { w: 44, h: 62, hp: 95,  speed: 115, dmg: 16, color: '#38bdf8', points: 200 },
  shadow:   { w: 42, h: 62, hp: 85,  speed: 150, dmg: 17, color: '#7c3aed', points: 230 },
  mech:     { w: 52, h: 66, hp: 145, speed: 95,  dmg: 20, color: '#94a3b8', points: 260 },
  boss:     { w: 86, h: 116, hp: 480, speed: 135, dmg: 24, color: '#d97706', points: 1500 },
};

let enemyIdCounter = 1;

export class Enemy {
  constructor(def) {
    const spec = ENEMY_SPECS[def.kind] || ENEMY_SPECS.grunt;
    this.id = `e-${enemyIdCounter++}`;
    this.kind = def.kind;
    this.x = def.x;
    this.y = def.y;
    this.w = spec.w;
    this.h = spec.h;
    this.hp = spec.hp;
    this.maxHp = spec.hp;
    this.speed = spec.speed;
    this.dmg = spec.dmg;
    this.color = spec.color;
    this.points = spec.points;
    this.minX = def.minX ?? def.x - 100;
    this.maxX = def.maxX ?? def.x + 100;
    this.dir = 1;
    this.vx = 0;
    this.hitFlash = 0;
    this.dead = false;
    this.deathTimer = 0;
    this.attackTimer = 0;
    this.vulnerable = false;
    this.phaseTimer = 0;
  }

  takeDamage(amount, knockbackX = 0, isHeavy = false) {
    if (this.dead) return false;
    const mult = this.kind === 'boss' && this.vulnerable ? 1.5 : 1;
    this.hp -= Math.round(amount * mult);
    this.hitFlash = 0.16;
    this.vx = this.kind === 'boss' ? knockbackX * 0.25 : knockbackX * (isHeavy ? 1 : 0.6);
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      this.deathTimer = 0.35;
      return true;
    }
    return false;
  }

  update(dt, player) {
    if (this.dead) {
      if (this.deathTimer > 0) this.deathTimer -= dt;
      return;
    }
    if (this.hitFlash > 0) this.hitFlash -= dt;

    if (this.kind === 'boss') {
      this.phaseTimer += dt;
      const cycle = this.phaseTimer % 6;
      if (cycle < 3.5) {
        this.vulnerable = false;
        const targetDir = player.x > this.x ? 1 : -1;
        this.dir = targetDir;
        this.x += targetDir * this.speed * dt;
      } else {
        // Vulnerable recovery window after heavy slam
        this.vulnerable = true;
      }
      this.x = Math.max(this.minX, Math.min(this.maxX, this.x));
    } else {
      this.x += this.dir * this.speed * dt;
      if (this.x < this.minX) { this.x = this.minX; this.dir = 1; }
      if (this.x > this.maxX) { this.x = this.maxX; this.dir = -1; }
    }

    if (Math.abs(this.vx) > 2) {
      this.x += this.vx * dt;
      this.vx *= Math.pow(0.82, dt * 60);
      this.x = Math.max(this.minX - 40, Math.min(this.maxX + 40, this.x));
    }
  }

  draw(ctx) {
    if (this.dead && this.deathTimer <= 0) return;
    ctx.save();
    if (this.dead) {
      ctx.globalAlpha = Math.max(0, this.deathTimer / 0.35);
    }

    ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // Eyes / visor
    ctx.fillStyle = this.vulnerable ? '#38bdf8' : '#fef08a';
    const eyeY = this.y + 16;
    const eyeX = this.dir === 1 ? this.x + this.w - 16 : this.x + 6;
    ctx.fillRect(eyeX, eyeY, 10, 5);

    // Boss crown / hammer silhouette
    if (this.kind === 'boss') {
      ctx.fillStyle = '#f5b942';
      ctx.fillRect(this.x + 12, this.y - 12, this.w - 24, 12);
      if (this.vulnerable) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.strokeRect(this.x - 4, this.y - 4, this.w + 8, this.h + 8);
      }
    }

    // Mini health bar
    if (!this.dead && this.hp < this.maxHp) {
      const bw = Math.max(this.w, 46);
      const bx = this.x + (this.w - bw) / 2;
      const by = this.y - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(bx, by, bw, 6);
      ctx.fillStyle = this.kind === 'boss' ? '#f59e0b' : '#ef4444';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), 6);
    }

    ctx.restore();
  }
}
