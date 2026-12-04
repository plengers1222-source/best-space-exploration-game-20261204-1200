import { BEST_KEY, STEP, SEED } from './config.js';
import { mulberry32 } from './random.js';
import { createWorld, EVENT_OVER } from './world.js';
import { Input } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const rng = mulberry32(seed);
const world = createWorld(rng);
const renderer = createRenderer(canvas);
const input = new Input(canvas);
const sound = new SoundBank();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {}
}

function announce(msg) {
  if (status) status.textContent = msg;
}

if (shot) {
  const scene = stageShot(shot, world);
  let painted = 0;
  function paintShot() {
    renderer.draw(world.state, scene.screen, scene.best, sound.muted);
    painted += 1;
    if (painted < 2) {
      requestAnimationFrame(paintShot);
    } else {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paintShot);
} else {
  input.attach();

  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let lastTime = performance.now();

  function startGame() {
    sound.ensure();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Survey started. Navigate Veyl Reach, collect ore, and scan worlds.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Mission ended. Final score ${world.state.score}. Best ${best}.`);
  }

  function handleInputActions(e) {
    sound.ensure();
    if (e.code === 'Enter') {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        startGame();
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Survey resumed.');
      }
    } else if (e.code === 'KeyP') {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Survey paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Survey resumed.');
      }
    } else if (e.code === 'KeyM') {
      const muted = sound.toggleMute();
      announce(`Audio muted: ${muted ? 'ON' : 'OFF'}`);
    }
  }

  window.addEventListener('keydown', handleInputActions);

  function loop(now) {
    const dt = Math.min(0.25, (now - lastTime) / 1000);
    lastTime = now;

    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        const events = world.step(STEP, input, sound);
        if (events & EVENT_OVER) {
          endGame();
        }
        accumulator -= STEP;
      }
    } else if (screen === SCREEN_TITLE) {
      world.step(STEP, { axisX: () => 0, axisY: () => 0, isDown: () => false, pointer: { down: false } }, null);
    }

    renderer.draw(world.state, screen, best, sound.muted);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame((now) => {
    lastTime = now;
    requestAnimationFrame(loop);
  });
}
