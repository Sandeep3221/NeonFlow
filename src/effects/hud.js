export class CyberHUD {
  constructor() {
    this.frames = 0;
    this.fps = 0;
    this.lastTime = performance.now();
  }

  updateFPS(now) {
    this.frames++;
    if (now - this.lastTime >= 1000) {
      this.fps = this.frames;
      this.frames = 0;
      this.lastTime = now;
    }
  }

  draw(ctx, width, height, state) {
    ctx.save();
    
    // Reset any scaling/translations (like mirroring) 
    // We expect this to be called from an un-transformed context, 
    // but just in case we set text settings explicitly
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = '#00ffcc';
    ctx.font = '14px "Inter", monospace';
    ctx.textAlign = 'left';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00ffcc';

    const padding = 30;
    let y = padding + 20;

    // Title
    ctx.font = 'bold 16px "Inter", sans-serif';
    ctx.fillText(`[ NEONFLOW OS v2.0 ]`, padding, y);
    y += 30;

    // Stats
    ctx.font = '13px "Inter", monospace';
    
    // FPS with fallback warning color
    if (this.fps > 0 && this.fps < 30) {
      ctx.fillStyle = '#ff4444';
      ctx.fillText(`FPS:       ${this.fps} [LOW PERF WARNING]`, padding, y);
      ctx.fillStyle = '#00ffcc'; // Reset for rest of HUD
    } else {
      ctx.fillText(`FPS:       ${this.fps}`, padding, y);
    }
    y += 20;
    ctx.fillText(`HANDS:     ${state.handCount}`, padding, y);
    y += 20;
    ctx.fillText(`GESTURE:   ${state.gesture}`, padding, y);
    y += 20;
    ctx.fillText(`PARTICLES: ${state.particleCount}`, padding, y);
    
    // Cinematic borders
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padding, padding, width - padding * 2, height - padding * 2);

    // Corner accents
    const cornerSize = 15;
    ctx.beginPath();
    ctx.moveTo(padding, padding + cornerSize);
    ctx.lineTo(padding, padding);
    ctx.lineTo(padding + cornerSize, padding);
    ctx.stroke();

    ctx.restore();
  }
}
