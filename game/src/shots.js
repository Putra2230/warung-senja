// The screenshot scenes behind ?shot=cover|dialogue|puzzle|ending. Each one plays the
// real rules forward from a fresh world — the same clickHotspot() calls a player makes
// — so every frame is what a short game really looks like, and the same seed always
// gives the same frame. Dialogue is left showing on the line the screenshot needs;
// only the cover's closing line is placed with showDialogue, after the state that
// earns it (key found, box opened) was reached through the rules.

import { DARTO_GIVE_GLASSES } from './dialogue.js';
import { SCREEN_ENDING, SCREEN_PLAY } from './world.js';

/** Advance an open dialogue until it closes. */
function drainDialogue(world) {
  while (world.state.dialogue) world.advanceDialogue();
}

/** Talk to Pak Darto, then close the whole introduction. */
function talk(world) {
  world.clickHotspot('darto');
  drainDialogue(world);
}

/** Open the drawer and take the small key, then close the line. */
function takeKey(world) {
  world.clickHotspot('drawer');
  drainDialogue(world);
}

/** Unlock the wooden box and take the glasses, then close the line. */
function openBox(world) {
  world.clickHotspot('box');
  drainDialogue(world);
}

/**
 * Set `world` to the named scene (cover, dialogue, puzzle or ending; any other name
 * is the cover) and return the screen to draw over it and the best time to show.
 */
export function stageShot(name, world) {
  world.reset();
  world.start();
  if (name === 'dialogue') {
    // The first meeting: Pak Darto's opening line, mid-conversation.
    world.clickHotspot('darto');
    return { screen: SCREEN_PLAY, best: null };
  }
  if (name === 'puzzle') {
    // The key is found, the box is opened, the glasses are in the bag.
    talk(world);
    takeKey(world);
    world.clickHotspot('box');
    return { screen: SCREEN_PLAY, best: null };
  }
  if (name === 'ending') {
    // The whole story, played through to the thank-you panel. The staged play took a
    // little while, so the finished time reads like a real playthrough, not 0 seconds.
    talk(world);
    takeKey(world);
    openBox(world);
    world.state.elapsed = 87;
    world.clickHotspot('darto');
    drainDialogue(world);
    return { screen: SCREEN_ENDING, best: null };
  }
  // Cover: everything found, about to hand the glasses over — the painted scene, all
  // four hotspot labels, a dialogue line, and two objects in the inventory strip.
  talk(world);
  takeKey(world);
  openBox(world);
  world.showDialogue(DARTO_GIVE_GLASSES);
  world.state.showLabels = true;
  return { screen: SCREEN_PLAY, best: null };
}
