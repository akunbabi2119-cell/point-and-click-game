// main.js — boot and game loop for The Lantern Keeper. Owns the canvas, the
// animation frame, mouse and keyboard input, and the order things are drawn:
// painted scene, Mira, glowing hotspots, inventory strip, dialogue bar, and
// the win overlay. Clicking a hotspot sends Mira walking to it; she acts the
// moment she arrives, so walking and using answer at once.

import { SoundFX } from './audio.js';
import { drawMira, sendMiraTo, updateMira } from './character.js';
import { drawDialogueBar } from './dialogue.js';
import { drawInventory, itemAtPoint, itemName } from './inventory.js';
import { hotspotAtPoint, hotspotsFor, useHotspot } from './puzzles.js';
import { drawHotspotGlow, drawScene } from './scene.js';
import { createState, resetState, say } from './state.js';

const WIDTH = 1280;
const HEIGHT = 720;
const GROUND_Y = 585;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = createState();
const fx = new SoundFX();

// A hotspot Mira is walking toward; its action runs when she arrives.
let pendingHotspot = null;

// Exposed for play-testing and screenshots: window.lanternGame.state.
window.lanternGame = { state };

function toCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function describeScene() {
  const sceneName = state.scene === 'lamp' ? 'the lamp room' : 'the cliffside path';
  statusLine.textContent = `${state.dialogue.speaker}: ${state.dialogue.text} You are in ${sceneName}.`;
}

function walkToHotspot(hotspot) {
  pendingHotspot = hotspot;
  sendMiraTo(state, hotspot.walkTo.x);
  state.mira.y = hotspot.walkTo.y;
  fx.click();
}

function arriveAtHotspot() {
  if (!pendingHotspot) return;
  const hotspot = pendingHotspot;
  pendingHotspot = null;
  useHotspot(state, hotspot, fx);
  describeScene();
}

canvas.addEventListener('mousemove', (event) => {
  const point = toCanvasPoint(event);
  state.mouse = point;
  const hotspot = hotspotAtPoint(state, point.x, point.y);
  state.hoveredHotspot = hotspot ? hotspot.id : null;
  const item = itemAtPoint(state, point.x, point.y);
  if (hotspot) {
    canvas.style.cursor = 'pointer';
    canvas.title = hotspot.label;
  } else if (item) {
    canvas.style.cursor = 'pointer';
    canvas.title = itemName(item);
  } else {
    canvas.style.cursor = 'default';
    canvas.title = '';
  }
});

canvas.addEventListener('click', (event) => {
  fx.ensure();
  if (state.won) {
    resetState(state);
    pendingHotspot = null;
    say(state, 'Mira', 'The storm is coming. I have to relight the great lamp before dark.');
    describeScene();
    return;
  }
  const point = toCanvasPoint(event);
  const item = itemAtPoint(state, point.x, point.y);
  if (item) {
    state.selectedItem = state.selectedItem === item ? null : item;
    fx.click();
    if (state.selectedItem) say(state, 'Mira', `Holding the ${itemName(item)}. Click something to use it on.`);
    describeScene();
    return;
  }
  const hotspot = hotspotAtPoint(state, point.x, point.y);
  if (hotspot) {
    walkToHotspot(hotspot);
    return;
  }
  // An empty click on the ground: just walk there.
  pendingHotspot = null;
  sendMiraTo(state, point.x);
  state.mira.y = state.scene === 'lamp' ? 600 : GROUND_Y;
  fx.click();
});

canvas.addEventListener('mouseleave', () => {
  state.hoveredHotspot = null;
  state.mouse = { x: -1, y: -1 };
  canvas.style.cursor = 'default';
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    const muted = fx.toggleMute();
    say(state, 'Mira', muted ? 'The evening goes quiet.' : 'The evening hums again.');
    describeScene();
    return;
  }
  const list = hotspotsFor(state);
  if (list.length === 0) return;
  if (event.key === 'Tab') {
    event.preventDefault();
    fx.ensure();
    const step = event.shiftKey ? -1 : 1;
    state.focusedHotspot = (state.focusedHotspot + step + list.length) % list.length;
    fx.click();
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    fx.ensure();
    const hotspot = list[state.focusedHotspot % list.length];
    if (hotspot) walkToHotspot(hotspot);
  }
});

function drawTooltip() {
  if (state.mouse.x < 0) return;
  const hotspot = hotspotAtPoint(state, state.mouse.x, state.mouse.y);
  const item = hotspot ? null : itemAtPoint(state, state.mouse.x, state.mouse.y);
  const label = hotspot ? hotspot.label : item ? itemName(item) : null;
  if (!label) return;
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  const width = ctx.measureText(label).width + 18;
  const x = Math.max(8, Math.min(WIDTH - width - 8, state.mouse.x + 14));
  const y = Math.max(8, state.mouse.y - 30);
  ctx.fillStyle = 'rgba(16, 12, 24, 0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 24, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd977';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + width / 2, y + 13);
  ctx.restore();
}

function drawWinOverlay() {
  const t = state.time - state.winTime;
  const alpha = Math.min(1, t * 0.8);
  ctx.save();
  ctx.fillStyle = `rgba(10, 8, 20, ${0.55 * alpha})`;
  ctx.fillRect(0, 0, WIDTH, 460);
  // The beam, sweeping across the win panel.
  const sweep = (Math.sin(state.time * 0.6) * 0.5 + 0.5) * 900;
  const beam = ctx.createLinearGradient(180 + sweep, 0, 420 + sweep, 0);
  beam.addColorStop(0, 'rgba(255, 230, 150, 0)');
  beam.addColorStop(0.5, `rgba(255, 230, 150, ${0.35 * alpha})`);
  beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(180 + sweep, 60);
  ctx.lineTo(420 + sweep, 60);
  ctx.lineTo(360 + sweep, 400);
  ctx.lineTo(240 + sweep, 400);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd977';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Light Is Lit!', WIDTH / 2, 180);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Mira relit the great lamp. Its beam sweeps the storm sea,', WIDTH / 2, 240);
  ctx.fillText('and every ship out there can find its way home tonight.', WIDTH / 2, 272);
  ctx.fillStyle = '#ffd977';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Pip purrs. The gulls cheer. You did it, little keeper.', WIDTH / 2, 330);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('Click anywhere to play again', WIDTH / 2, 400);
  ctx.restore();
}

function draw() {
  drawScene(ctx, state);
  const list = hotspotsFor(state);
  list.forEach((hotspot, index) => {
    drawHotspotGlow(ctx, hotspot, state, index === state.focusedHotspot % list.length);
  });
  drawMira(ctx, state);
  drawInventory(ctx, state);
  drawDialogueBar(ctx, state);
  drawTooltip();
  if (state.won) drawWinOverlay();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  updateMira(state, dt, () => fx.step());
  if (!state.mira.walking && pendingHotspot) arriveAtHotspot();
  draw();
  requestAnimationFrame(frame);
}

function fitCanvas() {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
}

fitCanvas();
describeScene();
requestAnimationFrame(frame);
