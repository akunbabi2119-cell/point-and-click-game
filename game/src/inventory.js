// inventory.js — the inventory strip at the bottom of the screen: what Mira
// carries, which item is selected, and the little painted icon for each object.
// Items are drawn in code, like everything else in the game.

// The strip occupies the band y=600..652; item slots start after the PACK label.
export const STRIP = { y: 600, height: 52, slot: 64, firstX: 78 };

export const ITEMS = {
  lantern: { name: 'Hand Lantern', short: 'Lantern', blurb: 'Mira’s own small lantern. Its flame is brave but tiny.' },
  notebook: { name: 'Keeper’s Notebook', short: 'Notebook', blurb: '“Oil first, then spark. Never spark first.” — the keeper’s hand.' },
  key: { name: 'Brass Key', short: 'Key', blurb: 'A heavy brass key, green at the edges, fished from the rowboat.' },
  oilcan: { name: 'Oil Can', short: 'Oil Can', blurb: 'Full of lamp oil from the sea-chest. Smells of the sea and work.' },
  matches: { name: 'Matches', short: 'Matches', blurb: 'A box of matches from the keeper’s coat. Dry, thank goodness.' },
};

export function itemName(id) {
  return (ITEMS[id] && ITEMS[id].name) || id;
}

// Hit-test: which inventory slot (if any) sits under a canvas point.
export function itemAtPoint(state, x, y) {
  if (y < STRIP.y + 6 || y > STRIP.y + STRIP.height - 6) return null;
  const index = Math.floor((x - STRIP.firstX) / STRIP.slot);
  if (index < 0 || index >= state.inventory.length) return null;
  const slotX = STRIP.firstX + index * STRIP.slot;
  if (x < slotX || x > slotX + 56) return null;
  return state.inventory[index];
}

function drawLanternIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-s * 0.28, -s * 0.5, s * 0.56, s * 0.12);
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.1, s * 0.3, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.08, s * 0.14, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -s * 0.55, s * 0.16, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-s * 0.34, s * 0.26, s * 0.68, s * 0.1);
  ctx.restore();
}

function drawNotebookIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(-s * 0.3, -s * 0.42, s * 0.6, s * 0.84);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(-s * 0.22, -s * 0.34, s * 0.44, s * 0.68);
  ctx.strokeStyle = '#5a3a6e';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.18 + i * s * 0.16);
    ctx.lineTo(s * 0.16, -s * 0.18 + i * s * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKeyIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(-s * 0.28, 0, s * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d1d';
  ctx.beginPath();
  ctx.arc(-s * 0.28, 0, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-s * 0.14, -s * 0.06, s * 0.55, s * 0.12);
  ctx.fillRect(s * 0.26, s * 0.06, s * 0.1, s * 0.18);
  ctx.fillRect(s * 0.4, s * 0.06, s * 0.1, s * 0.14);
  ctx.restore();
}

function drawOilCanIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#4a6b7a';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, s * 0.32, s * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33505e';
  ctx.fillRect(-s * 0.08, -s * 0.5, s * 0.16, s * 0.2);
  ctx.strokeStyle = '#33505e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s * 0.28, -s * 0.1);
  ctx.quadraticCurveTo(s * 0.55, -s * 0.35, s * 0.42, -s * 0.48);
  ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.arc(s * 0.42, -s * 0.5, s * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMatchesIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.2);
  ctx.fillStyle = '#a33b2e';
  ctx.fillRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.56);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.18);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-s * 0.05, -s * 0.1, s * 0.1, s * 0.42);
  ctx.beginPath();
  ctx.arc(0, -s * 0.12, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const ICON_DRAWERS = {
  lantern: drawLanternIcon,
  notebook: drawNotebookIcon,
  key: drawKeyIcon,
  oilcan: drawOilCanIcon,
  matches: drawMatchesIcon,
};

export function drawItemIcon(ctx, id, x, y, size) {
  const draw = ICON_DRAWERS[id];
  if (draw) draw(ctx, x, y, size);
}

// The inventory strip: dark wood band, one slot per carried item, the selected
// item lifted and gold-rimmed, and the hint text at the right.
export function drawInventory(ctx, state) {
  const { y, height } = STRIP;
  ctx.save();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, y, 1280, height);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, y, 1280, 4);
  ctx.fillStyle = '#c8a86a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 16, y + 14);
  state.inventory.forEach((id, index) => {
    const slotX = STRIP.firstX + index * STRIP.slot;
    const cy = y + 30;
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? '#5a4126' : '#33261a';
    ctx.strokeStyle = selected ? '#ffd977' : '#6b5233';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, slotX, y + 10, 56, 36, 7);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, id, slotX + 28, cy, 30);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((ITEMS[id] && ITEMS[id].short) || itemName(id), slotX + 28, y + 48);
  });
  ctx.fillStyle = '#bfae8a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.hint, 1264, y + 26);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
