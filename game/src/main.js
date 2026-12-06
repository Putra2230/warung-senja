// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between four screens: title, play, paused and ending.
//
// ?seed=N fixes the fireflies. ?shot=cover|dialogue|puzzle|ending (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, SCREEN_ENDING, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import {
  ACTION_CONFIRM, ACTION_MUTE, ACTION_NEXT_ITEM, ACTION_PAUSE, ACTION_RESTART, createInput,
} from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    const value = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '', 10);
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world.inventory, audio.muted, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, {
    toLogical: (x, y) => renderer.toLogical(x, y),
    hover: (point) => {
      world.state.hovered = world.hotspotAt(point.x, point.y);
    },
    click: (x, y) => {
      audio.resume();
      const sound = world.clickAt(x, y);
      playSound(sound);
    },
    cycleFocus: (direction) => world.cycleFocus(direction),
  });
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function playSound(tag) {
    if (tag === 'pickup') audio.pickup();
    else if (tag === 'locked') audio.locked();
    else if (tag === 'success') audio.success();
    else audio.click();
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.startAmbience();
    announce('Bermain. Bantu Rara menemukan kacamata Pak Darto.');
  }

  function endGame() {
    screen = SCREEN_ENDING;
    const seconds = Math.round(world.state.finishSeconds ?? 0);
    if (best === null || seconds < best) {
      best = seconds;
      saveBest(best);
    }
    announce(`Selesai. Pak Darto membaca suratnya dalam ${seconds} detik.`);
  }

  function handleActions() {
    // A mouse click starts the game too: the world's screen is the truth, so mirror a
    // click-started world into this loop's screen instead of leaving it on the title
    // (an Enter afterwards would otherwise call startGame() and reset the world).
    if (screen === SCREEN_TITLE && world.state.screen === SCREEN_PLAY) {
      screen = SCREEN_PLAY;
      audio.startAmbience();
      announce('Bermain. Bantu Rara menemukan kacamata Pak Darto.');
    }
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      if (screen !== SCREEN_ENDING) announce(muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (actions & ACTION_RESTART && (screen === SCREEN_PAUSED || screen === SCREEN_ENDING)) {
      startGame();
      return;
    }
    if (actions & ACTION_NEXT_ITEM && screen === SCREEN_PLAY) {
      world.inventory.selectNext();
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_ENDING && world.state.dialogue) {
        // The thank-you lines stay readable over the ending panel; Enter moves through them.
        world.advanceDialogue();
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Lanjut bermain.');
      } else if (screen === SCREEN_PLAY) {
        audio.resume();
        if (world.state.dialogue) {
          world.advanceDialogue();
        } else {
          const sound = world.activateFocused();
          playSound(sound);
          if (world.state.screen === SCREEN_ENDING) endGame();
        }
      }
    } else if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Lanjut bermain.');
      }
    }
    // A mouse click can finish the story too: mirror the world's screen into ours.
    if (screen === SCREEN_PLAY && world.state.screen === SCREEN_ENDING) endGame();
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP);
      return;
    }
    world.step(STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, world.inventory, audio.muted, best);
    // Probe for the play-test: the live state, refreshed every frame.
    window.__senja = {
      screen,
      stage: world.stage(),
      talked: world.state.talked,
      hasKey: world.state.hasKey,
      boxOpen: world.state.boxOpen,
      hasGlasses: world.state.hasGlasses,
      given: world.state.given,
      inventory: world.inventory.items.map((item) => item.id),
      selected: world.inventory.selected,
      dialogue: world.currentLine() ? world.currentLine().text : null,
      speaker: world.currentLine() ? world.currentLine().speaker : null,
      focused: world.state.focused,
      hovered: world.state.hovered,
      clicks: world.state.clicks,
      muted: audio.muted,
    };
  }

  // Leaving the tab pauses a running game rather than letting time run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  announce('Warung Senja. Tekan Enter atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
