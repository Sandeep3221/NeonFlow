import { distance, lerp } from '../utils/math.js';

export class EnergyBridge {
  constructor() {
    this.active = false;
    this.p1 = { x: 0, y: 0 };
    this.p2 = { x: 0, y: 0 };
    this.time = 0;
    this.invisibilityFrames = 0;
    this.maxInvisibility = 15; // Wait a few frames before disconnecting
  }

  update(hands, canvasWidth, canvasHeight, isFrozen) {
    if (isFrozen) return;

    this.time += 0.15;

    if (hands.length === 2) {
      this.invisibilityFrames = 0;
      this.active = true;

      // Calculate palm centers
      const getCenter = (hand) => {
        const palmPoints = [0, 5, 9, 13, 17];
        let cx = 0, cy = 0;
        for (let i of palmPoints) {
          cx += hand[i].x * canvasWidth;
          cy += hand[i].y * canvasHeight;
        }
        return { x: cx / 5, y: cy / 5 };
      };

      const targetP1 = getCenter(hands[0]);
      const targetP2 = getCenter(hands[1]);

      // Smooth interpolation for organic, elastic movement
      this.p1.x = lerp(this.p1.x || targetP1.x, targetP1.x, 0.2);
      this.p1.y = lerp(this.p1.y || targetP1.y, targetP1.y, 0.2);
      this.p2.x = lerp(this.p2.x || targetP2.x, targetP2.x, 0.2);
      this.p2.y = lerp(this.p2.y || targetP2.y, targetP2.y, 0.2);
    } else {
      this.invisibilityFrames++;
      if (this.invisibilityFrames > this.maxInvisibility) {
        this.active = false;
        this.p1 = { x: 0, y: 0 };
        this.p2 = { x: 0, y: 0 };
      }
    }
  }

  draw(ctx) {
    if (!this.active) return;
    
    const dist = distance(this.p1, this.p2);
    // Disconnect if stretched too far (e.g. 80% of screen width)
    if (dist > ctx.canvas.width * 0.8) return; 

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    
    const segments = Math.floor(dist / 15) + 5;
    const dx = (this.p2.x - this.p1.x) / segments;
    const dy = (this.p2.y - this.p1.y) / segments;
    
    // Core beam
    ctx.beginPath();
    ctx.moveTo(this.p1.x, this.p1.y);
    
    for (let i = 1; i < segments; i++) {
      const cx = this.p1.x + dx * i;
      const cy = this.p1.y + dy * i;
      
      // Procedural wiggle
      const wave = Math.sin(i * 0.8 - this.time) * (dist * 0.03);
      const noiseX = (Math.random() - 0.5) * 8;
      const noiseY = (Math.random() - 0.5) * 8;
      
      ctx.lineTo(cx + noiseX, cy + wave + noiseY);
    }
    ctx.lineTo(this.p2.x, this.p2.y);
    
    const thickness = Math.max(2, 12 - dist * 0.006);
    
    // Outer glow
    ctx.strokeStyle = '#a200ff';
    ctx.lineWidth = thickness + 8;
    ctx.shadowBlur = 35;
    ctx.shadowColor = '#d000ff';
    ctx.stroke();

    // Inner bright core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = thickness;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ffffff';
    ctx.stroke();

    ctx.restore();
  }
}
