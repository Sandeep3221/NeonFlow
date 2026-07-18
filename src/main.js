import './styles.css';
import { HandTracker } from './tracking/handTracker.js';
import { drawLandmarks } from './tracking/landmarks.js';
import { NeonTrail } from './effects/neonTrail.js';
import { FINGER_COLORS } from './effects/colors.js';
import { ParticleSystem } from './effects/particles.js';
import { EnergyOrb } from './effects/energyOrb.js';
import { EnergyBridge } from './effects/energyBridge.js';
import { CyberHUD } from './effects/hud.js';
import { detectGestures } from './tracking/gestures.js';

const FINGERTIPS = [4, 8, 12, 16, 20]; // Thumb, Index, Middle, Ring, Pinky

const video = document.getElementById('webcam');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const uiLayer = document.getElementById('ui-layer');
const statusText = document.getElementById('status-text');
const btnStart = document.getElementById('btn-start');
const btnRetry = document.getElementById('btn-retry');

// Initialize systems
const trails = [[], []];
const orbs = [new EnergyOrb(), new EnergyOrb()];
const energyBridge = new EnergyBridge();
const particleSystem = new ParticleSystem();
const hud = new CyberHUD();

for (let i = 0; i < 2; i++) {
  for (let j = 0; j < 5; j++) {
    trails[i].push(new NeonTrail(FINGER_COLORS[j]));
  }
}

let handTracker;
let lastVideoTime = -1;
let globalFreeze = false;
let fistStartTime = 0;
let isFistActive = false;
let currentGestureName = 'None';
let currentStream = null;

async function startCamera() {
  try {
    currentStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }
    });
    video.srcObject = currentStream;
    
    return new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play();
        resolve(true);
      };
    });
  } catch (err) {
    console.error("Camera error:", err);
    return false;
  }
}

function stopCamera() {
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
    currentStream = null;
  }
}
window.addEventListener('beforeunload', stopCamera);

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);

function render(now = performance.now()) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  if (!video.videoWidth) {
    requestAnimationFrame(render);
    return;
  }

  // 1. Derive globalFreeze state every frame unconditionally
  const fistHeldDuration = isFistActive ? (now - fistStartTime) : 0;
  globalFreeze = isFistActive && (fistHeldDuration > 300);

  // Calculate object-fit: cover dimensions
  const vRatio = video.videoWidth / video.videoHeight;
  const cRatio = canvas.width / canvas.height;
  let drawW, drawH, offX, offY;
  
  if (cRatio > vRatio) {
    drawW = canvas.width;
    drawH = canvas.width / vRatio;
    offX = 0;
    offY = (canvas.height - drawH) / 2;
  } else {
    drawH = canvas.height;
    drawW = canvas.height * vRatio;
    offX = (canvas.width - drawW) / 2;
    offY = 0;
  }

  // 1. Webcam feed
  ctx.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.scale(-1, 1);
  ctx.translate(-canvas.width, 0);
  ctx.drawImage(video, offX, offY, drawW, drawH);
  ctx.restore();

  if (!globalFreeze) {
    particleSystem.emitAmbient(canvas.width, canvas.height);
  }

  // Context for AR effects (mirrored and offset)
  ctx.save();
  ctx.scale(-1, 1);
  ctx.translate(-canvas.width, 0);
  ctx.translate(offX, offY);

  hud.updateFPS(now);
  let handCount = 0;

  if (video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    const results = handTracker.detect(performance.now());
    
    if (results && results.landmarks) {
      handCount = results.landmarks.length;
      
      // 1st pass: Detect global freeze
      let fistDetectedThisFrame = false;
      let pinchDetectedThisFrame = false;
      
      for (let i = 0; i < handCount; i++) {
        const gestures = detectGestures(results.landmarks[i], drawW, drawH);
        if (gestures.gesture === 'PINCH') {
          pinchDetectedThisFrame = true;
        } else if (gestures.gesture === 'FIST') {
          fistDetectedThisFrame = true;
        }
      }
      
      // Strict priority: PINCH > FIST
      if (pinchDetectedThisFrame) {
        fistDetectedThisFrame = false;
      }
      
      if (fistDetectedThisFrame) {
        if (!isFistActive) {
          isFistActive = true;
          fistStartTime = now;
        }
      } else {
        isFistActive = false;
        fistStartTime = 0;
      }
      
      const wasFrozen = globalFreeze;
      
      // Update the derived state immediately for this frame
      const currentFistDuration = isFistActive ? (now - fistStartTime) : 0;
      globalFreeze = isFistActive && (currentFistDuration > 300);

      if (wasFrozen && !globalFreeze) {
        for (const handTrails of trails) {
          for (const trail of handTrails) {
            trail.breakPath();
          }
        }
      }

      console.log({
        gesture: pinchDetectedThisFrame ? 'PINCH' : (fistDetectedThisFrame ? 'FIST' : 'OPEN_HAND'),
        pinch: pinchDetectedThisFrame,
        fist: fistDetectedThisFrame,
        freeze: globalFreeze
      });

      if (globalFreeze) {
        currentGestureName = 'Fist (Freeze)';
      } else if (pinchDetectedThisFrame) {
        currentGestureName = 'Pinch (Orb)';
      } else if (isFistActive) {
        currentGestureName = 'Fist (Holding...)';
      } else {
        currentGestureName = 'None';
      }

      // 2. & 3. Hand landmarks & skeleton
      drawLandmarks(ctx, results.landmarks, drawW, drawH);
      
      // Update trails and orbs
      for (let i = 0; i < trails.length; i++) {
        if (i < handCount) {
          const hand = results.landmarks[i];
          const gestures = detectGestures(hand, drawW, drawH);
          
          if (!globalFreeze && gestures.gesture === 'PINCH') {
            particleSystem.emit(gestures.pinchCenter.x, gestures.pinchCenter.y, '#ffffff', 4);
          }
          orbs[i].update(gestures.isPinch, gestures.pinchCenter?.x, gestures.pinchCenter?.y, globalFreeze);

          FINGERTIPS.forEach((tipIndex, j) => {
            const point = hand[tipIndex];
            if (!globalFreeze) {
              trails[i][j].addPoint(point.x * drawW, point.y * drawH);
            }
          });
        } else {
          orbs[i].update(false, 0, 0);
        }
      }
      
      // Update energy bridge
      energyBridge.update(results.landmarks, drawW, drawH, globalFreeze);
    } else {
      isFistActive = false;
      fistStartTime = 0;
      globalFreeze = false;
      currentGestureName = 'None';
      
      for (let i = 0; i < orbs.length; i++) {
        orbs[i].update(false, 0, 0, globalFreeze);
      }
      energyBridge.update([], drawW, drawH, globalFreeze);
    }
  }

  // 4. Finger trails
  for (const handTrails of trails) {
    for (const trail of handTrails) {
      trail.update(globalFreeze);
      trail.draw(ctx);
    }
  }

  // Orbs
  for (const orb of orbs) {
    orb.draw(ctx);
  }

  // 5. Energy bridge
  energyBridge.draw(ctx);

  // 6. Particles
  particleSystem.updateAndDraw(ctx, globalFreeze);
  
  ctx.restore();

  // Darken everything if frozen
  if (globalFreeze) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // 7. HUD
  hud.draw(ctx, canvas.width, canvas.height, {
    handCount,
    gesture: currentGestureName,
    particleCount: particleSystem.count
  });
  
  requestAnimationFrame(render);
}

async function init() {
  btnStart.classList.add('hidden');
  btnRetry.classList.add('hidden');
  resizeCanvas();
  
  try {
    statusText.innerText = "Initializing gesture engine...\nPreparing camera...";
    const cameraReady = await startCamera();
    
    if (!cameraReady) {
      statusText.innerText = "Camera access is required to run NeonFlow.";
      btnRetry.classList.remove('hidden');
      return;
    }
    
    statusText.innerText = "Initializing gesture engine...\nLoading vision model...";
    handTracker = new HandTracker(video);
    await handTracker.init();
    
    // Cinematic transition
    uiLayer.style.opacity = '0';
    setTimeout(() => {
      uiLayer.classList.add('hidden');
      requestAnimationFrame(render);
    }, 1000);
    
  } catch (error) {
    console.error("Initialization error:", error);
    statusText.innerText = "Error: Could not start tracking model.";
    btnRetry.classList.remove('hidden');
  }
}

btnStart.addEventListener('click', init);
btnRetry.addEventListener('click', init);
