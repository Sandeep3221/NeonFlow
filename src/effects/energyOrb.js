export class EnergyOrb {
  constructor() {
    this.size = 0;
    this.maxSize = 80;
    this.isActive = false;
    this.x = 0;
    this.y = 0;
    this.pulse = 0;
  }

  update(isPinching, x, y, isFrozen) {
    if (isFrozen) return;
    
    if (isPinching) {
      this.isActive = true;
      this.x = x;
      this.y = y;
      this.size += (this.maxSize - this.size) * 0.1; // Ease in
      this.pulse += 0.15;
    } else {
      this.size *= 0.8; // Ease out quickly
      if (this.size < 1) this.isActive = false;
    }
  }

  draw(ctx) {
    if (!this.isActive) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    
    // Dynamic pulsing size, clamped to prevent negative radius crashes
    const currentSize = this.size + Math.sin(this.pulse) * 6;
    const safeSize = Math.max(0, currentSize);
    
    if (safeSize <= 0) {
      ctx.restore();
      return;
    }
    
    // Inner bright core
    ctx.beginPath();
    ctx.arc(this.x, this.y, safeSize * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 25;
    ctx.shadowColor = '#00ffcc';
    ctx.fill();

    // Outer bloom
    ctx.beginPath();
    ctx.arc(this.x, this.y, safeSize, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 255, 204, 0.15)';
    ctx.shadowBlur = 50;
    ctx.shadowColor = '#00ffcc';
    ctx.fill();

    ctx.restore();
  }
}
