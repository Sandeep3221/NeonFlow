# 🌌 NeonFlow

**NeonFlow** is a cinematic, real-time hand-interaction AR experience running entirely in the browser. Powered by computer vision, it tracks your hands through your webcam and layers a state-of-the-art cyberpunk aesthetic directly over your world.

Built without React or heavy frameworks, NeonFlow demonstrates the raw power of Vanilla JavaScript, HTML5 Canvas, and modern web AI models.

## ✨ Features

- **Real-Time AR Tracking**: Detects up to two hands simultaneously with 21 trackable landmarks per hand.
- **Neon Finger Trails**: Smooth, glowing trails follow your fingertips with unique colors, dynamically adjusting thickness based on your movement speed.
- **Gesture Engine & State Machine**:
  - **Pinch (Energy Orb)**: Pinch your thumb and index finger to spawn a pulsing, cinematic energy orb. 
  - **Fist (Freeze Mode)**: Hold a closed fist to freeze time. Trails, particles, and energy effects suspend in mid-air while the screen darkens. Release to seamlessly resume.
- **Energy Bridge**: Brings two hands close together to form a procedural, wiggling lightning bridge connecting both palms.
- **Particle System**: An ambient physics-based particle engine featuring velocity, friction, decay, and bloom effects.
- **Cyber HUD**: A futuristic, lightweight UI overlay displaying real-time FPS, hand count, active gestures, and particle counts.
- **Zero-GC Architecture**: Engineered for rock-solid 60 FPS. All particle and trail buffers are pre-allocated using static pools to eliminate garbage collection spikes.

## 🛠️ Technology Stack

- **Build Tool**: [Vite](https://vitejs.dev/)
- **Logic**: Vanilla JavaScript (ES6 Modules)
- **Rendering**: HTML5 Canvas (2D Context)
- **Computer Vision**: [Google MediaPipe Tasks Vision](https://developers.google.com/mediapipe)
- **Styling**: Vanilla CSS3

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/NeonFlow.git
   cd NeonFlow
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`. 
*(Note: You must grant webcam permissions for the experience to work).*

## 🎮 How to Play / Interactions

1. **Open Hands**: Move your hands around to draw glowing neon trails in the air.
2. **Pinch**: Touch your thumb and index finger together to create an expanding Energy Orb.
3. **Fist**: Close your hand tightly for >300ms to activate Freeze Mode. The environment will pause. Open your hand to resume time.
4. **Two Hands**: Hold both hands up to activate the Energy Bridge between them.

## 📂 Project Structure

```text
src/
├── effects/
│   ├── colors.js         # Color palettes for trails and UI
│   ├── energyBridge.js   # Procedural lightning bridge logic
│   ├── energyOrb.js      # Pinch-triggered orb physics
│   ├── hud.js            # Real-time Cyber HUD rendering
│   ├── neonTrail.js      # Circular buffer trail rendering
│   └── particles.js      # Zero-GC particle physics engine
├── tracking/
│   ├── gestures.js       # Mathematical gesture state machine
│   ├── handTracker.js    # MediaPipe vision model integration
│   └── landmarks.js      # Skeletal AR overlay drawing
├── utils/
│   ├── constants.js      # Tuning variables
│   └── math.js           # Math helpers (distance, lerp)
├── main.js               # Central orchestrator and 60 FPS render loop
└── styles.css            # Cinematic UI and layout styles
```

## 🌍 Deployment

NeonFlow is optimized for production and can be easily deployed to platforms like Vercel, Netlify, or GitHub Pages.

### Vercel Deployment
The repository includes a `vercel.json` configured for Single Page Application (SPA) routing.
1. Push the code to GitHub.
2. Import the project in Vercel.
3. Vercel will automatically detect Vite and build the project using `npm run build`.

## 📄 License

This project is open-source and available under the MIT License.
