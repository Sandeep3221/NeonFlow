import { distance } from '../utils/math.js';
import { MAX_TRAIL_LENGTH, MAX_THICKNESS } from '../utils/constants.js';

export class NeonTrail {
  constructor(color) {
    this.color = color;
    // Pre-allocate objects to avoid garbage collection spikes
    this.points = Array.from({ length: MAX_TRAIL_LENGTH }, () => ({ x: 0, y: 0, age: 2.0 }));
    this.head = 0;
    this.length = 0;
  }

  addPoint(x, y) {
    const p = this.points[this.head];
    p.x = x;
    p.y = y;
    p.age = 0;
    
    this.head = (this.head + 1) % MAX_TRAIL_LENGTH;
    if (this.length < MAX_TRAIL_LENGTH) {
      this.length++;
    }
  }

  update(isFrozen) {
    for (let i = 0; i < MAX_TRAIL_LENGTH; i++) {
      if (this.points[i].age < 1.0) {
        if (!isFrozen) {
          this.points[i].age += 0.04; // Pause aging when frozen
        }
      }
    }
  }

  breakPath() {
    // Insert a stale point to cleanly separate old trails from new trails
    this.addPoint(0, 0);
    const idx = (this.head - 1 + MAX_TRAIL_LENGTH) % MAX_TRAIL_LENGTH;
    this.points[idx].age = 2.0;
  }

  draw(ctx) {
    if (this.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color;

    let prev = null;

    for (let i = 0; i < this.length; i++) {
      const idx = (this.head - this.length + i + MAX_TRAIL_LENGTH) % MAX_TRAIL_LENGTH;
      const p = this.points[idx];
      
      if (p.age >= 1.0) {
        prev = null; // Break path for stale points
        continue;
      }

      if (!prev) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      } else {
        const dist = distance(prev, p);
        if (dist > 150) {
          // Break path if there's a huge distance jump (e.g., after unfreezing)
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        } else {
          const thickness = Math.min(MAX_THICKNESS, Math.max(2, dist * 0.4));
          const alpha = 1 - p.age;

          ctx.strokeStyle = this.color;
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.lineWidth = thickness;
          
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        }
      }
      prev = p;
    }
    
    ctx.restore();
  }
}
