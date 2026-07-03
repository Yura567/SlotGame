# Pixi.js Slot Game

A simple HTML5 slot machine game built with **Pixi.js v8**, **TypeScript**, **Webpack**, **GSAP**, and **Spine** animations.

![Slot Game](assets/images/background.png)

## Features

- **Preload screen** — intro splash with title animation
- **Loading screen** — asset loading with progress bar
- **Main game scene** — background, 3-reel slot machine (1 row), spin button
- **3 symbols** — Lucky 7, Cherry, Golden Bell
- **Mock server** — simulated spin request/response with randomized results
- **Win detection** — all 3 matching symbols triggers win sound + GSAP animation
- **Spine character** — goblin mascot reacts to win/lose events (idle / walk animations)
- **Audio** — looping background music + win/lose/spin SFX with mute toggle

## Tech Stack

| Technology | Purpose |
|---|---|
| Pixi.js 8 | 2D WebGL rendering |
| TypeScript | Type-safe game logic |
| Webpack 5 | Module bundling & dev server |
| GSAP | Reel spin & win animations |
| Spine (@esotericsoftware/spine-pixi-v8) | Character animations |
| Docker | Containerized deployment (optional) |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (opens http://localhost:8080)
npm start

# Production build
npm run build

# Type check
npm run typecheck
```

After `npm start`, the game runs at **http://localhost:8080**.

### How to Play

1. Wait for the preload and loading screens to finish.
2. Click **SPIN** to spin the reels.
3. If all three reels show the same symbol — you win!
4. Use the **sound icon** (top-right) to mute/unmute all audio.

## Project Structure

```
├── assets/
│   ├── audio/          # Background music & SFX
│   ├── images/         # UI sprites, symbols, background
│   └── spine/          # Goblin Spine skeleton
├── public/
│   └── index.html      # HTML template
├── src/
│   ├── scenes/         # Preload, Loading, Game scenes
│   ├── game/           # Slot machine, reels, mock server
│   ├── spine/          # Spine character wrapper
│   ├── audio/          # Audio manager
│   └── App.ts          # Application & scene manager
├── webpack.config.js
├── tsconfig.json
├── Dockerfile
└── package.json
```

## Docker

```bash
# Build image
docker build -t pixi-slot-game .

# Run container
docker run -p 8080:80 pixi-slot-game
```

Then open **http://localhost:8080**.

## License

MIT
