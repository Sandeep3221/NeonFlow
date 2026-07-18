import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export class HandTracker {
  constructor(videoElement) {
    this.video = videoElement;
    this.handLandmarker = null;
    this.isLoaded = false;
  }

  async init() {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 2
    });
    this.isLoaded = true;
  }

  detect(timeMs) {
    if (!this.isLoaded || !this.video) return null;
    return this.handLandmarker.detectForVideo(this.video, timeMs);
  }
}
