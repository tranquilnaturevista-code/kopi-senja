// The game's rules and state, with no drawing and no browser in it: the puzzle
// chain, the inventory, the moth's memory of the stage, and the win condition.
// step() advances the walk and the world; act() runs a hotspot once Nara arrives.

import { HOTSPOTS, NARA, START_INVENTORY } from './config.js';
import { ACTION_LINES, HINTS, KUPU_LINES } from './story.js';

export const STAGE_START = 0;
export const STAGE_WATER = 1;
export const STAGE_FIRE = 2;
export const STAGE_BREWED = 3;
export const STAGE_SERVED = 4;

export function createWorld(random) {
  const state = {
    inventory: [...START_INVENTORY],
    selected: null, // inventory item id, or null
    kettleFilled: false,
    stoveLit: false,
    brewed: false,
    served: false,
    music: false,
    catPetted: false,
    stage: STAGE_START,
    steps: 0,
    elapsed: 0,
    won: false,
    // What the dialogue bar shows: { speaker, text }.
    line: { speaker: 'nara', text: HINTS.start },
    // Nara's walk: null when standing, { x, then } while walking to act.
    walk: null,
    naraX: 600,
    naraFacing: 1,
    naraBob: 0,
    // A short-lived sparkle at a hotspot that was just used.
    sparkle: null,
    mothMood: 0, // 0 calm, 1 happy (music), 2 delighted (served)
    catDance: 0,
  };

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function drop(item) {
    const at = state.inventory.indexOf(item);
    if (at !== -1) state.inventory.splice(at, 1);
    if (state.selected === item) state.selected = null;
  }

  function say(key) {
    const line = ACTION_LINES[key];
    if (line) state.line = { speaker: line.speaker, text: line.text };
  }

  function sparkleAt(hotspot) {
    state.sparkle = { x: hotspot.x, y: hotspot.y, t: 0 };
  }

  /** The moth's greeting for the current stage: she remembers what Nara did. */
  function kupuGreeting() {
    return { speaker: 'kupu', text: KUPU_LINES[state.stage] };
  }

  /** Run one hotspot's action. `item` is the selected inventory item, or null. */
  function act(hotspotId, item) {
    const hotspot = HOTSPOTS.find((h) => h.id === hotspotId);
    if (!hotspot || state.won) return;
    state.steps += 1;
    sparkleAt(hotspot);

    // Using an inventory item on a hotspot: only the story's own pairs work.
    if (item) {
      if (hotspotId === 'ketel' && item === 'water') return pourWater();
      if (hotspotId === 'ketel' && item === 'beans') return brewCoffee();
      if (hotspotId === 'tungku' && item === 'flame') return lightStove();
      if (hotspotId === 'radio' && item === 'coin') return playRadio();
      if (hotspotId === 'kupu' && item === 'coffee') return serveCoffee();
      say('wrongItem');
      return;
    }

    switch (hotspotId) {
      case 'kendi': {
        if (state.kettleFilled) { say('kendiDone'); return; }
        if (has('water')) { state.line = { speaker: 'nara', text: 'Air kendi sudah di tangan Nara. Tuangkan ke ketel.' }; return; }
        take('water');
        say('takeWater');
        return;
      }
      case 'ketel': {
        if (state.brewed) { say('brewNoBeans'); return; }
        if (!state.kettleFilled) {
          if (has('water')) return pourWater();
          say('kettleEmpty');
          return;
        }
        if (!state.stoveLit) { say('kettleCold'); return; }
        if (has('beans')) return brewCoffee();
        say('brewNoBeans');
        return;
      }
      case 'tungku': {
        if (state.stoveLit) { say('stoveLit'); return; }
        if (has('flame')) return lightStove();
        say('stoveCold');
        return;
      }
      case 'lentera': {
        if (state.stoveLit || has('flame')) { say('lanternLater'); return; }
        take('flame');
        say('takeFlame');
        return;
      }
      case 'kupu': {
        if (has('coffee')) return serveCoffee();
        state.line = kupuGreeting();
        return;
      }
      case 'radio': {
        if (state.music) { say('radioOn'); return; }
        if (has('coin')) return playRadio();
        say('radioOff');
        return;
      }
      case 'kucing': {
        state.catPetted = true;
        state.catDance = state.music ? 2.5 : 0;
        say(state.music ? 'catMusic' : 'catPet');
        return;
      }
      default:
        return;
    }
  }

  function pourWater() {
    drop('water');
    state.kettleFilled = true;
    state.stage = Math.max(state.stage, STAGE_WATER);
    say('pourWater');
  }

  function lightStove() {
    drop('flame');
    state.stoveLit = true;
    state.stage = Math.max(state.stage, STAGE_FIRE);
    say('lightStove');
  }

  function brewCoffee() {
    if (!state.kettleFilled) { say('brewNoWater'); return; }
    if (!state.stoveLit) { say('kettleCold'); return; }
    drop('beans');
    take('coffee');
    state.brewed = true;
    state.stage = Math.max(state.stage, STAGE_BREWED);
    say('brew');
  }

  function playRadio() {
    drop('coin');
    state.music = true;
    state.mothMood = 1;
    say('radioCoin');
  }

  function serveCoffee() {
    drop('coffee');
    take('gift');
    state.served = true;
    state.won = true;
    state.stage = STAGE_SERVED;
    state.mothMood = 2;
    say('serve');
  }

  /** Start walking to a hotspot; run `then` on arrival. */
  function walkTo(hotspotId, item) {
    const hotspot = HOTSPOTS.find((h) => h.id === hotspotId);
    if (!hotspot) return;
    const target = Math.min(NARA.maxX, Math.max(NARA.minX, hotspot.walkX));
    state.walk = { x: target, then: () => act(hotspotId, item) };
  }

  /** One fixed step: Nara walks, the cat's dance and the sparkle fade. */
  function step(dt) {
    state.elapsed += dt;
    if (state.walk) {
      const dx = state.walk.x - state.naraX;
      const move = NARA.walkSpeed * dt;
      if (Math.abs(dx) <= move) {
        state.naraX = state.walk.x;
        const then = state.walk.then;
        state.walk = null;
        state.naraBob = 0;
        if (then) then();
      } else {
        state.naraX += Math.sign(dx) * move;
        state.naraFacing = Math.sign(dx);
        state.naraBob += dt * 10;
      }
    }
    if (state.sparkle) {
      state.sparkle.t += dt;
      if (state.sparkle.t > 0.9) state.sparkle = null;
    }
    if (state.catDance > 0) state.catDance = Math.max(0, state.catDance - dt);
  }

  function reset() {
    state.inventory = [...START_INVENTORY];
    state.selected = null;
    state.kettleFilled = false;
    state.stoveLit = false;
    state.brewed = false;
    state.served = false;
    state.music = false;
    state.catPetted = false;
    state.stage = STAGE_START;
    state.steps = 0;
    state.elapsed = 0;
    state.won = false;
    state.line = { speaker: 'nara', text: HINTS.start };
    state.walk = null;
    state.naraX = 600;
    state.naraFacing = 1;
    state.naraBob = 0;
    state.sparkle = null;
    state.mothMood = 0;
    state.catDance = 0;
  }

  reset();
  return { state, act, walkTo, step, reset, has, kupuGreeting };
}
