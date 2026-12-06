// The screenshot scenes behind ?shot=cover|play|start|end. Each one drives the
// real rules forward from a fresh world with a fixed script of hotspot uses, so
// the frame is what a short game really looks like and the same seed always
// gives the same frame. Every staged scene keeps exactly two objects in the
// inventory strip, shows three labelled hotspots, a character, and a dialogue line.

import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { HINTS } from './story.js';

/** Run the world's actions in order, waiting for each walk to finish. */
function playScript(world, script) {
  for (const [hotspot, item] of script) {
    world.walkTo(hotspot, item ?? null);
    let guard = 0;
    while (world.state.walk && guard < 600) {
      world.step(1 / 60);
      guard += 1;
    }
    if (world.state.walk) world.state.walk = null;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best result to show. Unknown names stage the title scene.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'cover') {
    // Mid-game, at the puzzle's heart: the kettle is filled, the stove is lit,
    // steam rises, and the strip still holds the starting two objects.
    playScript(world, [['kendi'], ['ketel', 'water'], ['lentera'], ['tungku', 'flame']]);
    world.state.line = { speaker: 'kupu', text: '“Api sudah menyala. Aku bisa mendengar air itu bernyanyi. Sedikit lagi, Nak.”' };
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'play') {
    // The coffee is brewed and ready to serve: coin and Kopi Senja in the strip.
    playScript(world, [
      ['kendi'], ['ketel', 'water'], ['lentera'], ['tungku', 'flame'], ['ketel', 'beans'],
    ]);
    world.state.line = { speaker: 'kupu', text: '“Aroma itu... ya, itu dia. Kopi Senja. Sajikan padaku, dan pasar ini akan terang setahun lagi.”' };
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // The dawn ending: the coffee served, the moth delighted, the panel up.
    playScript(world, [
      ['kendi'], ['ketel', 'water'], ['lentera'], ['tungku', 'flame'], ['ketel', 'beans'], ['kupu', 'coffee'],
    ]);
    world.state.elapsed = 214;
    world.state.line = { speaker: 'kupu', text: '“Untukmu, Nak — Sayap Kunang. Selama ia berpendar, warungmu takkan pernah gelap.”' };
    return { screen: SCREEN_OVER, best: 8 };
  }
  // Title: the fresh stall at night, two objects in the strip, the intro line.
  world.state.line = { speaker: 'nara', text: HINTS.start };
  return { screen: SCREEN_TITLE, best: 0 };
}
