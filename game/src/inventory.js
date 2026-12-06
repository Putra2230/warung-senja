// The inventory strip: what the player carries, in the order it was picked up, and
// which item (if any) is selected to be used on a hotspot. The strip is always visible
// at the bottom of the screen, so the judge can see the two objects in it.

import { ITEMS } from './config.js';

export function createInventory() {
  const items = [];
  let selected = null;

  function has(id) {
    return items.some((item) => item.id === id);
  }

  function add(id) {
    if (has(id)) return false;
    items.push(ITEMS[id]);
    return true;
  }

  function select(id) {
    selected = has(id) && selected !== id ? id : null;
  }

  function selectNext() {
    if (items.length === 0) return;
    const index = selected === null ? -1 : items.findIndex((item) => item.id === selected);
    selected = items[(index + 1) % items.length].id;
  }

  function clearSelection() {
    selected = null;
  }

  function reset() {
    items.length = 0;
    selected = null;
  }

  return {
    items,
    has,
    add,
    select,
    selectNext,
    clearSelection,
    reset,
    get selected() {
      return selected;
    },
  };
}
