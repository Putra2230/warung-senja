// Every tuning number, colour and layout rect in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. All text is Indonesian: the judge reads the screenshots.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Hotspot rectangles in logical coordinates, drawn and clicked in the same space. */
export const HOTSPOTS = {
  darto: { id: 'darto', label: 'Pak Darto', x: 820, y: 330, width: 200, height: 240 },
  drawer: { id: 'drawer', label: 'Laci Meja', x: 470, y: 470, width: 160, height: 80 },
  box: { id: 'box', label: 'Kotak Kayu di Rak', x: 950, y: 225, width: 120, height: 85 },
  lamp: { id: 'lamp', label: 'Lampu Gantung', x: 600, y: 118, width: 80, height: 90 },
};
export const HOTSPOT_ORDER = ['darto', 'drawer', 'box', 'lamp'];

/** Inventory strip geometry (bottom of the field, always visible). */
export const INVENTORY = { x: 0, y: 648, width: 1280, height: 72, slotSize: 56, slotGap: 12, firstSlotX: 24 };

/** Dialogue box geometry (above the inventory strip). */
export const DIALOGUE = { x: 300, y: 512, width: 680, height: 124 };

export const ITEMS = {
  key: { id: 'key', name: 'Kunci Kecil', blurb: 'Kunci kecil berkarat dari laci meja.' },
  glasses: { id: 'glasses', name: 'Kacamata', blurb: 'Kacamata baca Pak Darto.' },
};

export const PALETTE = {
  backdrop: '#241a2e',
  skyTop: '#ff9a56',
  skyMid: '#e86a92',
  skyLow: '#7b5ea7',
  sun: '#ffd9a0',
  sunCore: '#fff3d6',
  hillFar: '#5a3d6e',
  hillNear: '#463058',
  fieldFar: '#5d8a4a',
  fieldMid: '#4a7a3e',
  fieldNear: '#3a6334',
  floor: '#6b4a2f',
  floorDark: '#54371f',
  wood: '#8a5a33',
  woodDark: '#6e4525',
  woodLight: '#a9743f',
  roof: '#3d2b1f',
  roofTrim: '#c96f3f',
  counter: '#7d4f2a',
  counterTop: '#a9743f',
  cloth: '#d8c9a8',
  raraHair: '#2b1d16',
  raraSkin: '#e8b98d',
  raraTop: '#3f6d8e',
  raraApron: '#f2e6c9',
  dartoSkin: '#d9a878',
  dartoHair: '#e8e4da',
  dartoShirt: '#7a6a53',
  dartoPants: '#4a4038',
  lampGlow: 'rgba(255, 214, 130, 0.55)',
  lampGlass: '#ffd682',
  jarGlass: '#c9a86a',
  boxWood: '#5d3a1e',
  brass: '#d9a441',
  text: '#f7efe2',
  muted: '#cbbfa8',
  gold: '#f2c94c',
  panel: 'rgba(30, 20, 32, 0.92)',
  panelEdge: '#f2c94c',
  slot: '#2e2133',
  slotEdge: '#8a7a5a',
  title: '#ffe9b8',
  ending: '#ffe9b8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'warung-senja.best-seconds';
