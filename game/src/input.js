// Keyboard and pointer input for a point-and-click game. The mouse does the clicking;
// the keyboard does the same work: Tab or the arrow keys move the focus between
// hotspots, Enter or Space activates the focused one, I cycles the inventory selection,
// Esc pauses, M mutes, R restarts. One-shot presses are queued as bit flags and taken
// once by the loop, so a press between two frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;
export const ACTION_MUTE = 8;
export const ACTION_NEXT_ITEM = 16;

const CYCLE = new Set(['Tab', 'ArrowRight', 'ArrowDown']);
const CYCLE_BACK = new Set(['ArrowLeft', 'ArrowUp']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['Escape', 'KeyP']);
const RESTART = new Set(['KeyR']);
const MUTE = new Set(['KeyM']);
const NEXT_ITEM = new Set(['KeyI']);

export function createInput(canvas, hooks) {
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (CYCLE.has(event.code)) {
      if (!event.repeat) hooks.cycleFocus(1);
      event.preventDefault();
    } else if (CYCLE_BACK.has(event.code)) {
      if (!event.repeat) hooks.cycleFocus(-1);
      event.preventDefault();
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (NEXT_ITEM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_NEXT_ITEM;
    } else return;
  });

  // A key released while the tab is hidden never sends keyup: nothing held here needs it.
  window.addEventListener('blur', () => {});

  canvas.addEventListener('pointermove', (event) => {
    hooks.hover(hooks.toLogical(event.clientX, event.clientY));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = hooks.toLogical(event.clientX, event.clientY);
    hooks.click(point.x, point.y);
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
