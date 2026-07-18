import { distance } from '../utils/math.js';

export function detectGestures(hand, canvasWidth, canvasHeight) {
  // Convert normalized coordinates to absolute for accurate distance mapping
  const p = (landmark) => ({ x: landmark.x * canvasWidth, y: landmark.y * canvasHeight });
  
  const thumbTip = p(hand[4]);
  const indexTip = p(hand[8]);
  const middleTip = p(hand[12]);
  const ringTip = p(hand[16]);
  const pinkyTip = p(hand[20]);
  const wrist = p(hand[0]);
  const middleBase = p(hand[9]);

  // Calculate hand scale based on palm size (wrist to middle finger base)
  const palmSize = distance(wrist, middleBase);

  // Pinch: Thumb and Index are very close relative to hand size
  const pinchDist = distance(thumbTip, indexTip);
  const isPinch = pinchDist < palmSize * 0.8;

  // Fist: All fingertips are curled in towards the wrist
  const fistThreshold = palmSize * 1.5;
  let isFist = false;
  
  // Rule 2 & 3: FIST and PINCH are mutually exclusive, FIST has lower priority
  if (!isPinch) {
    isFist = 
      distance(indexTip, wrist) < fistThreshold &&
      distance(middleTip, wrist) < fistThreshold &&
      distance(ringTip, wrist) < fistThreshold &&
      distance(pinkyTip, wrist) < fistThreshold;
  }

  let gesture = 'OPEN_HAND';
  if (isPinch) gesture = 'PINCH';
  else if (isFist) gesture = 'FIST';

  return {
    isPinch: gesture === 'PINCH',
    isFist: gesture === 'FIST',
    gesture,
    pinchCenter: gesture === 'PINCH' ? {
      x: (thumbTip.x + indexTip.x) / 2,
      y: (thumbTip.y + indexTip.y) / 2
    } : null
  };
}
