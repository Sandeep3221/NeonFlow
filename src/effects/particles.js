export class ParticleSystem {
  constructor(maxParticles = 500) {
    // Pre-allocate to prevent memory leaks and GC spikes
    this.pool = Array.from({ length: maxParticles }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, decay: 0, color: '', size: 0
    }));
    this.activeCount = 0;
  }

  emit(x, y, color, speed = 6) {
    const p = this.pool.find(p => !p.active);
    if (!p) return;
    
    p.active = true;
    p.x = x; 
    p.y = y;
    p.vx = (Math.random() - 0.5) * speed;
    p.vy = (Math.random() - 0.5) * speed;
    p.life = 1.0;
    p.decay = 0.015 + Math.random() * 0.02;
    p.color = color;
    p.size = Math.random() * 4 + 2;
  }

  emitAmbient(width, height) {
    if (Math.random() > 0.06) return;
    const p = this.pool.find(p => !p.active);
    if (!p) return;

    p.active = true;
    p.x = Math.random() * width;
    p.y = height + 10;
    p.vx = (Math.random() - 0.5) * 0.6;
    p.vy = Math.random() * -1 - 0.5;
    p.life = 1.0;
    p.decay = 0.003;
    p.color = 'rgba(0, 255, 204, 0.3)';
    p.size = Math.random() * 2 + 1;
  }

  updateAndDraw(ctx, isFrozen) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.activeCount = 0;
    
    for (let i = 0; i < this.pool.length; i++) {
      let p = this.pool[i];
      if (!p.active) continue;
      
      if (!isFrozen) {
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
      }

      if (p.life <= 0) {
        p.active = false;
        continue;
      }

      this.activeCount++;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.1, p.size * p.life), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.fill();
    }
    
    ctx.restore();
  }
  
  get count() {
    return this.activeCount;
  }
}
