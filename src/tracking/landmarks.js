import { LANDMARK_COLOR } from '../effects/colors.js';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17] // Palm base
];

export function drawLandmarks(ctx, landmarks, width, height) {
  ctx.save();
  
  for (const hand of landmarks) {
    // Draw Skeleton Lines
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(0, 255, 255, 0.8)';
    
    for (const [start, end] of HAND_CONNECTIONS) {
      const p1 = hand[start];
      const p2 = hand[end];
      ctx.moveTo(p1.x * width, p1.y * height);
      ctx.lineTo(p2.x * width, p2.y * height);
    }
    ctx.stroke();

    // Draw Dots
    ctx.fillStyle = LANDMARK_COLOR;
    ctx.shadowBlur = 0; // Reset shadow for dots
    for (const point of hand) {
      ctx.beginPath();
      ctx.arc(point.x * width, point.y * height, 1.5, 0, 2 * Math.PI); // Smaller size
      ctx.fill();
    }
  }
  
  ctx.restore();
}
