// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// four screens: title, play, paused and the dawn ending.
//
// ?seed=N fixes the sky. ?shot=cover|play|start|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createParticles } from './particles.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const world = createWorld(random);
const particles = createParticles(random);
const renderer = createRenderer(canvas, random);
const sound = createSound();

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
  } catch {
    // Storage can be off (private windows): the best result then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    particles.step(STEP, world.state.stoveLit, world.state.mothMood);
    renderer.draw(world.state, scene.screen, scene.best, { hovered: () => null, focused: () => null, pointer: { x: -1, y: -1, inside: false }, muted: false }, particles, 2.4);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  // A read-only handle for automated play-tests (the same state the renderer paints).
  window.__kopi = world;
  let screen = SCREEN_TITLE;
  let best = readBest();
  let muted = false;
  let accumulator = 0;
  let last = performance.now();
  let time = 0;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    sound.click();
    announce('Bermain. Sajikan Kopi Senja sebelum fajar.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (best === 0 || world.state.steps < best) {
      best = world.state.steps;
      saveBest(best);
    }
    sound.win();
    announce(`Fajar tiba. Kopi tersaji dalam ${world.state.steps} langkah.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      muted = sound.toggleMute();
      if (!muted && world.state.music) sound.startRadio();
    }
    if (actions & ACTION_RESTART && screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_PLAY) {
      // Enter/Space uses the keyboard-focused hotspot, as a click would.
      const focused = input.focused();
      world.walkTo(focused.id, world.state.selected);
      world.state.selected = null;
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      if (screen === SCREEN_TITLE) startGame();
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Bermain.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    // Sound follows the world: the radio starts when the coin drops in.
    if (world.state.music && !muted) sound.startRadio();
    if (!world.state.music) sound.stopRadio();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const before = world.state.steps;
        const wasWon = world.state.won;
        world.step(STEP);
        particles.step(STEP, world.state.stoveLit, world.state.mothMood);
        time += STEP;
        if (world.state.sparkle && before !== world.state.steps) {
          particles.burst(world.state.sparkle.x, world.state.sparkle.y);
        }
        if (!wasWon && world.state.won) endGame();
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) break;
      }
    } else {
      accumulator = 0;
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        particles.step(STEP, world.state.stoveLit, world.state.mothMood);
        time += STEP;
      }
    }
    input.muted = muted;
    renderer.draw(world.state, screen, best, input, particles, time);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  announce('Kopi Senja. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
