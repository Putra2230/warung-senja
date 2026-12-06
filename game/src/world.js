// The game's rules and state, with no drawing and no browser in it: the story stages,
// the four hotspots, the inventory, and the dialogue queue. step() advances one fixed
// step; clickHotspot() is the one place a click changes the world, so the screenshot
// stager and the play-test drive exactly the same rules a player does.
//
// The story, in order: talk to Pak Darto -> find the small key in the counter drawer ->
// unlock the wooden box on the spice shelf -> find the glasses -> give them to Pak
// Darto -> he reads his son's letter. Pak Darto remembers what has happened: the line
// he gives depends on the stage, computed from the flags, never repeated blindly.

import { DIALOGUE, HOTSPOTS, HOTSPOT_ORDER, INVENTORY, STEP } from './config.js';
import {
  BOX_EMPTY, BOX_LOCKED, BOX_OPEN, DARTO_AFTER_ENDING, DARTO_AFTER_KEY, DARTO_AFTER_TALK,
  DARTO_GIVE_GLASSES, DARTO_INTRO, DRAWER_EMPTY, DRAWER_FIRST, HINT_IDLE, LAMP_EARLY, LAMP_HINT,
} from './dialogue.js';
import { createInventory } from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ENDING = 'ending';

const WRONG_USE = [
  { speaker: 'Rara', text: 'Benda itu tidak cocok dipakai di sini.' },
];

function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

export function createWorld(random) {
  const inventory = createInventory();
  const fireflies = [];
  for (let index = 0; index < 14; index += 1) {
    fireflies.push({
      x: 60 + random() * 1160,
      y: 430 + random() * 180,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.8,
    });
  }

  const state = {
    screen: SCREEN_TITLE,
    talked: false,
    hasKey: false,
    boxOpen: false,
    hasGlasses: false,
    given: false,
    dialogue: null,
    hovered: null,
    focused: null,
    showLabels: false,
    clicks: 0,
    elapsed: 0,
    finishSeconds: null,
    lampPhase: 0,
    fireflies,
  };

  /** The story stage, derived from the flags so it can never disagree with them. */
  function stage() {
    if (state.given) return 'done';
    if (state.hasGlasses) return 'glasses';
    if (state.hasKey) return 'key';
    if (state.talked) return 'talked';
    return 'start';
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.talked = false;
    state.hasKey = false;
    state.boxOpen = false;
    state.hasGlasses = false;
    state.given = false;
    state.dialogue = null;
    state.hovered = null;
    state.focused = null;
    state.showLabels = false;
    state.clicks = 0;
    state.elapsed = 0;
    state.finishSeconds = null;
    state.lampPhase = 0;
    inventory.reset();
  }

  function showDialogue(lines) {
    state.dialogue = { lines, index: 0 };
  }

  function currentLine() {
    if (!state.dialogue) return null;
    return state.dialogue.lines[state.dialogue.index];
  }

  /** Advance the open dialogue one line; returns true when a line was still showing. */
  function advanceDialogue() {
    if (!state.dialogue) return false;
    state.dialogue.index += 1;
    if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
    return true;
  }

  function start() {
    state.screen = SCREEN_PLAY;
  }

  function giveGlasses() {
    state.given = true;
    state.finishSeconds = state.elapsed;
    state.screen = SCREEN_ENDING;
    return 'success';
  }

  /**
   * The one place a hotspot changes the world. Returns a sound tag for the caller:
   * 'click' (plain), 'pickup' (an item was taken), 'locked' (the box refused),
   * 'success' (the story finished).
   */
  function clickHotspot(id) {
    state.clicks += 1;
    const selected = inventory.selected;
    inventory.clearSelection();

    // Using a selected inventory item on a hotspot: the wrong item says so plainly.
    if (selected === 'key' && id !== 'box') {
      showDialogue([{ speaker: 'Rara', text: 'Kunci Kecil ini bukan untuk itu.' }]);
      return 'click';
    }
    if (selected === 'glasses' && id !== 'darto') {
      showDialogue([{ speaker: 'Rara', text: 'Kacamata ini untuk Pak Darto, bukan untuk itu.' }]);
      return 'click';
    }
    if (selected !== null && id !== 'box' && id !== 'darto') {
      showDialogue(WRONG_USE);
      return 'click';
    }

    if (id === 'darto') {
      const now = stage();
      if (now === 'done') {
        showDialogue(DARTO_AFTER_ENDING);
        return 'click';
      }
      if (now === 'glasses') {
        showDialogue(DARTO_GIVE_GLASSES);
        return giveGlasses();
      }
      if (now === 'key') {
        showDialogue(DARTO_AFTER_KEY);
        return 'click';
      }
      if (now === 'talked') {
        showDialogue(DARTO_AFTER_TALK);
        return 'click';
      }
      state.talked = true;
      showDialogue(DARTO_INTRO);
      return 'click';
    }

    if (id === 'drawer') {
      if (!state.hasKey) {
        state.hasKey = true;
        inventory.add('key');
        showDialogue(DRAWER_FIRST);
        return 'pickup';
      }
      showDialogue(DRAWER_EMPTY);
      return 'click';
    }

    if (id === 'box') {
      if (state.boxOpen) {
        showDialogue(BOX_EMPTY);
        return 'click';
      }
      if (!state.hasKey) {
        showDialogue(BOX_LOCKED);
        return 'locked';
      }
      state.boxOpen = true;
      state.hasGlasses = true;
      inventory.add('glasses');
      showDialogue(BOX_OPEN);
      return 'pickup';
    }

    if (id === 'lamp') {
      showDialogue(stage() === 'start' || stage() === 'talked' ? LAMP_EARLY : LAMP_HINT);
      return 'click';
    }

    return 'click';
  }

  function hotspotAt(x, y) {
    for (const id of HOTSPOT_ORDER) {
      if (pointIn(HOTSPOTS[id], x, y)) return id;
    }
    return null;
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.height) return null;
    for (let index = 0; index < inventory.items.length; index += 1) {
      const slotX = INVENTORY.firstSlotX + index * (INVENTORY.slotSize + INVENTORY.slotGap);
      if (x >= slotX && x <= slotX + INVENTORY.slotSize) return inventory.items[index].id;
    }
    return null;
  }

  /**
   * A click at logical coordinates. While a dialogue is open, a click anywhere except
   * an inventory slot advances it; otherwise the click picks an inventory item or
   * activates the hotspot under it. Returns a sound tag, as clickHotspot does.
   */
  function clickAt(x, y) {
    if (state.screen === SCREEN_TITLE) {
      start();
      return 'click';
    }
    if (state.screen !== SCREEN_PLAY) return 'click';
    const slot = inventorySlotAt(x, y);
    if (slot !== null) {
      inventory.select(slot);
      return 'click';
    }
    if (state.dialogue) {
      advanceDialogue();
      return 'click';
    }
    const id = hotspotAt(x, y);
    if (id === null) {
      if (!state.talked && !state.hasKey) showDialogue(HINT_IDLE);
      return 'click';
    }
    return clickHotspot(id);
  }

  function cycleFocus(direction) {
    const current = state.focused === null ? -1 : HOTSPOT_ORDER.indexOf(state.focused);
    const next = (current + direction + HOTSPOT_ORDER.length) % HOTSPOT_ORDER.length;
    state.focused = HOTSPOT_ORDER[next];
  }

  function activateFocused() {
    if (state.screen === SCREEN_TITLE) {
      start();
      return 'click';
    }
    if (state.screen !== SCREEN_PLAY) return 'click';
    if (state.dialogue) {
      advanceDialogue();
      return 'click';
    }
    if (state.focused === null) cycleFocus(1);
    return clickHotspot(state.focused);
  }

  function step(dt) {
    state.lampPhase += dt;
    if (state.screen === SCREEN_PLAY) state.elapsed += dt;
    for (const fly of state.fireflies) {
      fly.phase += dt * fly.speed;
    }
  }

  reset();
  return {
    state,
    inventory,
    stage,
    reset,
    start,
    step,
    clickAt,
    clickHotspot,
    hotspotAt,
    inventorySlotAt,
    cycleFocus,
    activateFocused,
    advanceDialogue,
    currentLine,
    showDialogue,
  };
}

// Re-exported so main.js can keep one import for the step size.
export { STEP };
