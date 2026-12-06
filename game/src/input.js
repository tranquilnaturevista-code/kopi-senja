// Keyboard and pointer input. Mouse: hover a hotspot (the cursor and its label
// answer at once), click it to walk there and use it; click an inventory slot to
// pick an item up, then click a hotspot to use the item on it. Keyboard: Tab
// cycles hotspots, Enter/Space uses the focused one, 1-5 pick inventory items,
// P pauses, M mutes, R restarts after the dawn ending.

import { FIELD, HOTSPOTS, UI } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const RESTART = new Set(['KeyR']);

export function createInput(canvas, world) {
  let actions = 0;
  // Where the pointer is in playfield coordinates, and what it hovers.
  const pointer = { x: -1, y: -1, inside: false };
  let hovered = null;
  let focusedIndex = 3; // the kettle, centre stage, is focused first

  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (clientX - rect.left - ox) / scale,
      y: (clientY - rect.top - oy) / scale,
    };
  }

  function hotspotAt(x, y) {
    // The kettle and the stove overlap, so take the hotspot whose centre the
    // pointer is nearest to (by distance over radius), not the first listed.
    let found = null;
    let foundScore = Infinity;
    for (const h of HOTSPOTS) {
      const dx = x - h.x;
      const dy = y - h.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > h.r) continue;
      const score = d / h.r;
      if (score < foundScore) {
        foundScore = score;
        found = h;
      }
    }
    return found;
  }

  function slotAt(x, y) {
    if (y < UI.barY + 11 || y > UI.barY + 11 + UI.slotSize) return -1;
    for (let i = 0; i < UI.slotCount; i += 1) {
      const sx = UI.inventoryX + i * (UI.slotSize + UI.slotGap);
      if (x >= sx && x <= sx + UI.slotSize) return i;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toField(event.clientX, event.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    hovered = hotspotAt(p.x, p.y);
    canvas.style.cursor = hovered ? 'pointer' : slotAt(p.x, p.y) >= 0 ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    hovered = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toField(event.clientX, event.clientY);
    const slot = slotAt(p.x, p.y);
    if (slot >= 0) {
      const item = world.state.inventory[slot];
      world.state.selected = world.state.selected === item ? null : item ?? null;
      return;
    }
    const hotspot = hotspotAt(p.x, p.y);
    if (hotspot) {
      focusedIndex = HOTSPOTS.indexOf(hotspot);
      world.walkTo(hotspot.id, world.state.selected);
      world.state.selected = null;
      return;
    }
    // Clicking empty space puts the item back down.
    world.state.selected = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (CONFIRM.has(event.code)) {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (PAUSE.has(event.code)) {
      actions |= ACTION_PAUSE;
      event.preventDefault();
    } else if (MUTE.has(event.code)) {
      actions |= ACTION_MUTE;
    } else if (RESTART.has(event.code)) {
      actions |= ACTION_RESTART;
    } else if (event.code === 'Tab') {
      focusedIndex = (focusedIndex + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      event.preventDefault();
    } else if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5));
      const item = world.state.inventory[n - 1];
      if (item) world.state.selected = world.state.selected === item ? null : item;
    }
  });

  return {
    pointer,
    hovered() {
      return hovered;
    },
    focused() {
      return HOTSPOTS[focusedIndex];
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
