# best-space-exploration-game-20261204-1200

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/plengers1222-source/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/plengers1222-source/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

## Veyl Drift

**Veyl Drift** is an immersive top-down 2D canvas space exploration game. Pilot the survey skiff *Kestrel* across the uncharted Veyl Reach star map, scan all 5 unique planets (**Cinder**, **Tidepool**, **Ember**, **Hollow**, and **Verdant**), collect valuable ore crystals, manage your fuel reserves (both thrusting and scanning consume fuel—dock safely at Harbor Station to refuel and repair), dodge hazardous asteroid fields, and watch the live discovery log fill up with planetary data. Surveying all 5 planets grants a substantial completion bonus; dropping to zero hull integrity or running out of fuel ends the run.

## How to Play

- Serve the `game/` directory with any static server, or run `node serve.ts` and open `http://localhost:8080`.
- **Thrust / Movement:** Use `WASD` or Arrow Keys.
- **Scan:** Hold `E` when near a planet to survey it.
- **Navigation:** Click any planet on screen or map to set a navigation marker.
- **Game Controls:** `Enter` to start or restart, `P` to pause, `M` to mute audio.

## How It Is Built

Built entirely with clean, dependency-free vanilla JavaScript ES modules located under `game/src/`:
- `main.js`: Game loop, state management, and event handling.
- `world.js`: Physics simulation, entities, celestial bodies, and collision detection.
- `render.js`: Canvas rendering, HUD overlays, and visual effects.
- `config.js`: Centralized tuning parameters and constants.
- `shots.js`: Deterministic screenshot generation scenes.
- `audio.js`: Synthesized WebAudio sound effects.

No external libraries or network requests are used at runtime. At the root, `main.ts` bundles and copies `game/` and `screenshots/` output assets, building the complete dossier using `vendor/makefun-game.ts`.

## Screenshots

The `screenshots/` directory contains deterministic captures documenting key gameplay moments (`1-play.jpg` serves as the cover image):
- `1-play.jpg` — Active gameplay and navigation in the Veyl Reach.
- `2-survey.jpg` — Surveying planets and collecting data.
- `3-start.jpg` — Start screen and mission briefing.
- `4-end.jpg` — Run summary and completion metrics.

<sub>Entered on [make.fun](https://make.fun/?ref=d5ttfqve)</sub>
