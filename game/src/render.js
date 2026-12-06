// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Everything is painted with canvas paths and gradients — the dusk sky, the rice
// fields, the wooden warung, Rara behind the counter and Pak Darto at his table — so the
// game needs no image file at all. Hotspots glow gold when hovered or keyboard-focused,
// and their labels are drawn over the scene.

import { DIALOGUE, FIELD, FONT, FONT_UI, HOTSPOTS, HOTSPOT_ORDER, INVENTORY, PALETTE } from './config.js';
import { SCREEN_ENDING, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const TITLE_LINES = [
  'Bantu Rara menemukan kacamata Pak Darto',
  'sebelum ia pulang — supaya ia bisa membaca',
  'surat dari anaknya.',
];
const PAUSED_LINES = ['Permainan dijeda. Tekan Esc untuk lanjut, R untuk mulai lagi.'];

function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (context.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}:${font ?? FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font ?? FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function rect(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  function circle(x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function ellipse(x, y, rx, ry, color) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  }

  // ---- the painted scene ----

  function drawSky() {
    const sky = context.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, 440);
    // The low sun and its glow.
    const glow = context.createRadialGradient(1000, 210, 10, 1000, 210, 150);
    glow.addColorStop(0, 'rgba(255, 220, 150, 0.85)');
    glow.addColorStop(1, 'rgba(255, 220, 150, 0)');
    context.fillStyle = glow;
    context.fillRect(850, 60, 300, 300);
    circle(1000, 210, 46, PALETTE.sun);
    circle(1000, 210, 34, PALETTE.sunCore);
    // Distant hills.
    context.fillStyle = PALETTE.hillFar;
    context.beginPath();
    context.moveTo(0, 400);
    context.quadraticCurveTo(260, 330, 560, 395);
    context.quadraticCurveTo(820, 440, 1080, 385);
    context.quadraticCurveTo(1200, 360, 1280, 395);
    context.lineTo(1280, 440);
    context.lineTo(0, 440);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.hillNear;
    context.beginPath();
    context.moveTo(0, 425);
    context.quadraticCurveTo(340, 385, 700, 420);
    context.quadraticCurveTo(1020, 448, 1280, 415);
    context.lineTo(1280, 445);
    context.lineTo(0, 445);
    context.closePath();
    context.fill();
  }

  function drawFields() {
    rect(0, 440, FIELD.width, 60, PALETTE.fieldFar);
    rect(0, 500, FIELD.width, 60, PALETTE.fieldMid);
    rect(0, 560, FIELD.width, 88, PALETTE.fieldNear);
    // Rice rows: short strokes that catch the last light.
    context.strokeStyle = 'rgba(220, 235, 180, 0.35)';
    context.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      const y = 470 + row * 48;
      for (let x = 20; x < FIELD.width; x += 46) {
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + 14, y - 12);
        context.stroke();
      }
    }
    // The wooden floor of the warung, in front of the fields.
    rect(0, 600, FIELD.width, 48, PALETTE.floor);
    context.fillStyle = PALETTE.floorDark;
    for (let x = 0; x < FIELD.width; x += 90) context.fillRect(x, 600, 3, 48);
  }

  function drawWarung(state) {
    // Roof beam and thatch awning across the top.
    rect(60, 96, 1160, 26, PALETTE.roof);
    context.fillStyle = PALETTE.roofTrim;
    context.beginPath();
    context.moveTo(40, 122);
    context.lineTo(1240, 122);
    context.lineTo(1200, 78);
    context.lineTo(80, 78);
    context.closePath();
    context.fill();
    rect(80, 78, 1120, 10, PALETTE.roofTrim);
    // Wooden posts at the sides.
    rect(96, 122, 22, 480, PALETTE.woodDark);
    rect(1162, 122, 22, 480, PALETTE.woodDark);
    // The window on the left wall, open on the sunset.
    rect(150, 180, 180, 150, PALETTE.woodDark);
    const winSky = context.createLinearGradient(0, 190, 0, 320);
    winSky.addColorStop(0, PALETTE.skyTop);
    winSky.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = winSky;
    context.fillRect(160, 190, 160, 130);
    circle(288, 232, 18, PALETTE.sunCore);
    rect(232, 190, 8, 130, PALETTE.woodDark);
    rect(160, 248, 160, 8, PALETTE.woodDark);
    // The spice shelf on the right, with jars and the locked wooden box.
    rect(920, 200, 220, 14, PALETTE.wood);
    rect(920, 316, 220, 14, PALETTE.wood);
    for (const jarX of [935, 985, 1090]) {
      ellipse(jarX + 16, 196, 17, 12, PALETTE.jarGlass);
      rect(jarX, 168, 32, 28, PALETTE.jarGlass);
      rect(jarX, 160, 32, 10, PALETTE.woodDark);
    }
    // The wooden box: brass corners, a keyhole while it is locked.
    const box = HOTSPOTS.box;
    rect(box.x, box.y + 30, box.width, 55, PALETTE.boxWood);
    context.fillStyle = PALETTE.woodLight;
    context.beginPath();
    context.moveTo(box.x, box.y + 30);
    context.lineTo(box.x + box.width / 2, box.y);
    context.lineTo(box.x + box.width, box.y + 30);
    context.closePath();
    context.fill();
    rect(box.x + box.width / 2 - 4, box.y + 18, 8, 22, PALETTE.brass);
    if (!state.boxOpen) {
      circle(box.x + box.width / 2, box.y + 56, 6, PALETTE.brass);
      rect(box.x + box.width / 2 - 2, box.y + 56, 4, 10, PALETTE.brass);
    } else {
      // Open lid, tipped back.
      context.fillStyle = PALETTE.woodLight;
      context.beginPath();
      context.moveTo(box.x, box.y + 30);
      context.lineTo(box.x + 18, box.y - 18);
      context.lineTo(box.x + box.width - 18, box.y - 18);
      context.lineTo(box.x + box.width, box.y + 30);
      context.closePath();
      context.fill();
    }
    // The hanging lamp: cord, glow, glass shade.
    const sway = Math.sin(state.lampPhase * 0.6) * 6;
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(640, 122);
    context.lineTo(640 + sway, 158);
    context.stroke();
    const lampGlow = context.createRadialGradient(640 + sway, 178, 4, 640 + sway, 178, 90);
    lampGlow.addColorStop(0, PALETTE.lampGlow);
    lampGlow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    context.fillStyle = lampGlow;
    context.fillRect(640 + sway - 90, 88, 180, 180);
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.moveTo(640 + sway - 22, 158);
    context.lineTo(640 + sway + 22, 158);
    context.lineTo(640 + sway + 30, 196);
    context.lineTo(640 + sway - 30, 196);
    context.closePath();
    context.fill();
    circle(640 + sway, 190, 10, PALETTE.lampGlass);
  }

  function drawCounter() {
    // The long wooden counter Rara stands behind, with the drawer in its front.
    rect(380, 430, 380, 26, PALETTE.counterTop);
    rect(388, 456, 364, 150, PALETTE.counter);
    context.fillStyle = PALETTE.woodDark;
    for (let x = 420; x < 752; x += 64) context.fillRect(x, 456, 3, 150);
    // The drawer: a brass knob and a frame that says "open me".
    const drawer = HOTSPOTS.drawer;
    rect(drawer.x, drawer.y, drawer.width, drawer.height, PALETTE.woodLight);
    context.strokeStyle = PALETTE.woodDark;
    context.lineWidth = 3;
    context.strokeRect(drawer.x + 4, drawer.y + 4, drawer.width - 8, drawer.height - 8);
    circle(drawer.x + drawer.width / 2, drawer.y + drawer.height / 2, 9, PALETTE.brass);
    // A cup and a small plate on the counter top.
    rect(700, 402, 34, 28, PALETTE.cloth);
    ellipse(717, 402, 17, 6, PALETTE.brass);
  }

  function drawRara() {
    // Rara, the young owner, behind the counter: hair in a bun, teal kebaya, cream apron.
    const x = 560;
    // Body and apron (partly hidden by the counter).
    context.fillStyle = PALETTE.raraTop;
    context.beginPath();
    context.moveTo(x - 42, 470);
    context.quadraticCurveTo(x - 46, 380, x - 26, 356);
    context.lineTo(x + 26, 356);
    context.quadraticCurveTo(x + 46, 380, x + 42, 470);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.raraApron;
    context.beginPath();
    context.moveTo(x - 30, 470);
    context.lineTo(x - 22, 380);
    context.lineTo(x + 22, 380);
    context.lineTo(x + 30, 470);
    context.closePath();
    context.fill();
    // Arms resting on the counter.
    context.strokeStyle = PALETTE.raraSkin;
    context.lineWidth = 13;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x - 30, 392);
    context.lineTo(x - 58, 432);
    context.moveTo(x + 30, 392);
    context.lineTo(x + 58, 432);
    context.stroke();
    // Neck, head, hair with a bun and a small flower pin.
    rect(x - 8, 330, 16, 28, PALETTE.raraSkin);
    circle(x, 306, 30, PALETTE.raraSkin);
    context.fillStyle = PALETTE.raraHair;
    context.beginPath();
    context.arc(x, 300, 31, Math.PI, 0);
    context.quadraticCurveTo(x + 31, 322, x + 24, 292);
    context.quadraticCurveTo(x, 262, x - 24, 292);
    context.quadraticCurveTo(x - 31, 322, x - 31, 300);
    context.closePath();
    context.fill();
    circle(x, 268, 12, PALETTE.raraHair);
    circle(x + 26, 282, 5, '#e86a92');
    // Eyes and a small smile.
    context.fillStyle = '#2b1d16';
    circle(x - 11, 306, 3, '#2b1d16');
    circle(x + 11, 306, 3, '#2b1d16');
    context.strokeStyle = '#8a4a2f';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, 318, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }

  function drawDarto(state) {
    // Pak Darto, seated at his table on the right, white-haired, reading glasses missing.
    const x = 915;
    // Table and chair.
    rect(830, 520, 190, 16, PALETTE.wood);
    rect(850, 536, 12, 70, PALETTE.woodDark);
    rect(988, 536, 12, 70, PALETTE.woodDark);
    rect(1010, 470, 14, 136, PALETTE.woodDark);
    rect(1010, 470, 60, 12, PALETTE.woodDark);
    // The unread letter on the table.
    context.fillStyle = '#f2e6c9';
    context.save();
    context.translate(905, 516);
    context.rotate(-0.06);
    context.fillRect(-28, -12, 56, 24);
    context.strokeStyle = '#8a7a5a';
    context.lineWidth = 1;
    for (let line = 0; line < 3; line += 1) {
      context.beginPath();
      context.moveTo(-22, -6 + line * 7);
      context.lineTo(20, -6 + line * 7);
      context.stroke();
    }
    context.restore();
    // Seated body: shirt, folded hands, legs under the table.
    context.fillStyle = PALETTE.dartoShirt;
    context.beginPath();
    context.moveTo(x - 44, 560);
    context.quadraticCurveTo(x - 50, 440, x - 28, 412);
    context.lineTo(x + 28, 412);
    context.quadraticCurveTo(x + 50, 440, x + 44, 560);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.dartoPants;
    rect(x - 40, 540, 80, 66, PALETTE.dartoPants);
    // Arms folded on the table.
    context.strokeStyle = PALETTE.dartoSkin;
    context.lineWidth = 14;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x - 30, 448);
    context.lineTo(x - 52, 512);
    context.moveTo(x + 30, 448);
    context.lineTo(x + 52, 512);
    context.stroke();
    // Neck, head, white hair, and — once found — the glasses on his face.
    rect(x - 9, 384, 18, 30, PALETTE.dartoSkin);
    circle(x, 360, 32, PALETTE.dartoSkin);
    context.fillStyle = PALETTE.dartoHair;
    context.beginPath();
    context.arc(x, 352, 33, Math.PI * 1.02, Math.PI * 1.98);
    context.quadraticCurveTo(x + 33, 330, x + 20, 336);
    context.quadraticCurveTo(x, 322, x - 20, 336);
    context.quadraticCurveTo(x - 33, 330, x - 33, 352);
    context.closePath();
    context.fill();
    // Squinting eyes while the glasses are missing; open and smiling once he has
    // them on — only after Rara actually hands them over, not while they sit in her bag.
    context.fillStyle = '#2b1d16';
    if (state.given) {
      circle(x - 12, 360, 3, '#2b1d16');
      circle(x + 12, 360, 3, '#2b1d16');
      context.strokeStyle = '#3a2a1a';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(x - 12, 360, 10, 0, Math.PI * 2);
      context.arc(x + 12, 360, 10, 0, Math.PI * 2);
      context.moveTo(x - 2, 360);
      context.lineTo(x + 2, 360);
      context.stroke();
    } else {
      context.beginPath();
      context.moveTo(x - 18, 360);
      context.lineTo(x - 6, 360);
      context.moveTo(x + 6, 360);
      context.lineTo(x + 18, 360);
      context.stroke();
    }
    context.strokeStyle = '#8a4a2f';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, 374, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    context.stroke();
  }

  function drawFireflies(state) {
    for (const fly of state.fireflies) {
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(fly.phase));
      const x = fly.x + Math.sin(fly.phase * 0.7) * 14;
      const y = fly.y + Math.cos(fly.phase * 0.5) * 8;
      context.fillStyle = `rgba(255, 230, 140, ${alpha.toFixed(2)})`;
      context.beginPath();
      context.arc(x, y, 3, 0, Math.PI * 2);
      context.fill();
    }
  }

  // ---- hotspots, dialogue, inventory ----

  function drawHotspotHighlights(state) {
    for (const id of HOTSPOT_ORDER) {
      const spot = HOTSPOTS[id];
      const active = state.hovered === id || state.focused === id;
      const show = state.showLabels || active;
      if (active) {
        const pulse = 0.5 + 0.3 * Math.sin(state.lampPhase * 4);
        context.strokeStyle = `rgba(242, 201, 76, ${pulse.toFixed(2)})`;
        context.lineWidth = 3;
        context.setLineDash([8, 6]);
        context.strokeRect(spot.x - 6, spot.y - 6, spot.width + 12, spot.height + 12);
        context.setLineDash([]);
      } else if (state.screen === SCREEN_PLAY) {
        // A small gold dot marks every hotspot as usable, even at rest.
        context.fillStyle = 'rgba(242, 201, 76, 0.85)';
        context.beginPath();
        context.arc(spot.x + spot.width / 2, spot.y - 14, 4, 0, Math.PI * 2);
        context.fill();
      }
      if (show) {
        context.font = `600 20px ${FONT_UI}`;
        const labelWidth = context.measureText(spot.label).width + 20;
        const labelX = Math.min(Math.max(spot.x + spot.width / 2 - labelWidth / 2, 8), FIELD.width - labelWidth - 8);
        const labelY = Math.max(spot.y - 44, 8);
        context.fillStyle = 'rgba(30, 20, 32, 0.9)';
        context.fillRect(labelX, labelY, labelWidth, 28);
        context.strokeStyle = PALETTE.gold;
        context.lineWidth = 1;
        context.strokeRect(labelX, labelY, labelWidth, 28);
        context.fillStyle = PALETTE.title;
        context.textAlign = 'center';
        context.fillText(spot.label, labelX + labelWidth / 2, labelY + 20);
      }
    }
  }

  function drawItemIcon(id, x, y, size) {
    if (id === 'key') {
      context.strokeStyle = PALETTE.brass;
      context.lineWidth = 4;
      context.beginPath();
      context.arc(x + size * 0.32, y + size * 0.38, size * 0.16, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(x + size * 0.44, y + size * 0.5);
      context.lineTo(x + size * 0.84, y + size * 0.82);
      context.moveTo(x + size * 0.68, y + size * 0.66);
      context.lineTo(x + size * 0.6, y + size * 0.8);
      context.moveTo(x + size * 0.78, y + size * 0.76);
      context.lineTo(x + size * 0.7, y + size * 0.9);
      context.stroke();
    } else if (id === 'glasses') {
      context.strokeStyle = '#3a2a1a';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(x + size * 0.3, y + size * 0.5, size * 0.18, 0, Math.PI * 2);
      context.arc(x + size * 0.7, y + size * 0.5, size * 0.18, 0, Math.PI * 2);
      context.moveTo(x + size * 0.48, y + size * 0.5);
      context.lineTo(x + size * 0.52, y + size * 0.5);
      context.moveTo(x + size * 0.12, y + size * 0.48);
      context.lineTo(x + size * 0.06, y + size * 0.4);
      context.moveTo(x + size * 0.88, y + size * 0.48);
      context.lineTo(x + size * 0.94, y + size * 0.4);
      context.stroke();
      context.fillStyle = 'rgba(180, 220, 255, 0.35)';
      context.beginPath();
      context.arc(x + size * 0.3, y + size * 0.5, size * 0.18, 0, Math.PI * 2);
      context.arc(x + size * 0.7, y + size * 0.5, size * 0.18, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawInventory(state, inventory) {
    rect(INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, '#241a2e');
    rect(INVENTORY.x, INVENTORY.y, INVENTORY.width, 3, PALETTE.woodLight);
    text('TAS', INVENTORY.firstSlotX, INVENTORY.y + 24, 18, PALETTE.muted, 'left', FONT_UI);
    for (let index = 0; index < inventory.items.length; index += 1) {
      const item = inventory.items[index];
      const slotX = INVENTORY.firstSlotX + 70 + index * (INVENTORY.slotSize + INVENTORY.slotGap);
      const slotY = INVENTORY.y + 8;
      context.fillStyle = PALETTE.slot;
      context.fillRect(slotX, slotY, INVENTORY.slotSize, INVENTORY.slotSize);
      context.strokeStyle = inventory.selected === item.id ? PALETTE.gold : PALETTE.slotEdge;
      context.lineWidth = inventory.selected === item.id ? 3 : 1;
      context.strokeRect(slotX, slotY, INVENTORY.slotSize, INVENTORY.slotSize);
      drawItemIcon(item.id, slotX, slotY, INVENTORY.slotSize);
    }
    const hint = inventory.items.length === 0
      ? 'Tas masih kosong — klik benda di warung untuk mengambilnya.'
      : inventory.selected
        ? `Terpilih: ${inventory.items.find((item) => item.id === inventory.selected).name} — klik benda lain untuk menggunakannya.`
        : 'Klik benda di tas untuk memilihnya, lalu klik tempat menggunakannya.';
    text(hint, 340, INVENTORY.y + 42, 17, PALETTE.muted, 'left', FONT_UI);
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    const line = state.dialogue.lines[state.dialogue.index];
    const box = DIALOGUE;
    context.fillStyle = PALETTE.panel;
    context.fillRect(box.x, box.y, box.width, box.height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(box.x, box.y, box.width, box.height);
    text(line.speaker, box.x + 24, box.y + 30, 20, PALETTE.gold, 'left', FONT_UI);
    context.font = `22px ${FONT}`;
    const lines = wrapText(context, line.text, box.width - 48);
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    lines.forEach((wrapped, index) => {
      context.fillText(wrapped, box.x + 24, box.y + 62 + index * 28);
    });
    text('klik / Enter ▸', box.x + box.width - 16, box.y + box.height - 12, 15, PALETTE.muted, 'right', FONT_UI);
  }

  function drawHud(state, muted) {
    text('WARUNG SENJA', 24, 34, 24, PALETTE.title, 'left');
    text('Kacamata Pak Darto', 24, 58, 16, PALETTE.muted, 'left', FONT_UI);
    const right = `Langkah: ${state.clicks}   ${muted ? 'Suara: mati (M)' : 'Suara: hidup (M)'}   Esc: jeda`;
    text(right, FIELD.width - 24, 34, 15, PALETTE.muted, 'right', FONT_UI);
  }

  function drawPanel(title, lines, prompt) {
    const width = 640;
    const height = 150 + lines.length * 34;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 72, 46, PALETTE.title, 'center');
    lines.forEach((line, index) => {
      text(line, FIELD.width / 2, y + 122 + index * 34, 22, PALETTE.muted, 'center');
    });
    text(prompt, FIELD.width / 2, y + height - 30, 22, PALETTE.gold, 'center');
  }

  /** Paint one frame: the scene, then the HUD, dialogue and inventory, or a panel. */
  function draw(state, inventory, muted, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky();
    drawFields();
    drawWarung(state);
    drawCounter();
    drawRara();
    drawDarto(state);
    drawFireflies(state);
    if (state.screen === SCREEN_TITLE) {
      drawPanel('WARUNG SENJA', TITLE_LINES, 'Klik atau tekan Enter untuk mulai');
      return;
    }
    drawHud(state, muted);
    drawHotspotHighlights(state);
    drawDialogue(state);
    drawInventory(state, inventory);
    if (state.screen === SCREEN_PAUSED) {
      drawPanel('Jeda', PAUSED_LINES, 'Esc: lanjut   R: mulai lagi');
    } else if (state.screen === SCREEN_ENDING) {
      const seconds = state.finishSeconds === null ? 0 : Math.round(state.finishSeconds);
      const bestLine = best === null ? 'Selesaikan lagi lebih cepat untuk mencatat waktu terbaikmu.' : `Waktu terbaikmu: ${best} detik.`;
      drawPanel('SELESAI — Terima kasih, Rara!', [
        'Pak Darto membaca surat si Budi sampai habis,',
        `sambil tersenyum. Selesai dalam ${seconds} detik dan ${state.clicks} klik.`,
        bestLine,
      ], 'Tekan R untuk main lagi');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return {
    draw,
    /** Convert a window pixel into logical playfield coordinates. */
    toLogical(clientX, clientY) {
      const rectBox = canvas.getBoundingClientRect();
      return {
        x: (clientX - rectBox.left - view.x / (window.devicePixelRatio || 1)) / view.scale * (window.devicePixelRatio || 1),
        y: (clientY - rectBox.top - view.y / (window.devicePixelRatio || 1)) / view.scale * (window.devicePixelRatio || 1),
      };
    },
  };
}
