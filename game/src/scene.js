// scene.js — the painted backgrounds: a dusk cliffside path outside the
// lighthouse, and the lamp room inside it. Everything is drawn in code with
// gradients, shapes and silhouettes: a stormy sky, a restless sea, gulls, the
// striped lighthouse as the focal point, and the warm lamp at the top of it.
// Also draws the pulsing golden glow that marks every usable hotspot.

import { SCENE_CLIFF, SCENE_LAMP_ROOM } from './state.js';

export function drawScene(ctx, state) {
  if (state.scene === SCENE_LAMP_ROOM) drawLampRoom(ctx, state);
  else drawCliffside(ctx, state);
}

// --- The cliffside path ----------------------------------------------------

function drawCliffside(ctx, state) {
  const t = state.time;
  // Dusk sky: violet above, ember orange at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#2c2350');
  sky.addColorStop(0.55, '#6e4470');
  sky.addColorStop(0.85, '#c96f3f');
  sky.addColorStop(1, '#e8a35c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 420);

  // Low sun over the sea, half drowned in cloud, and a few early stars.
  ctx.fillStyle = 'rgba(255, 214, 130, 0.9)';
  ctx.beginPath();
  ctx.arc(220, 300, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 130, 0.25)';
  ctx.beginPath();
  ctx.arc(220, 300, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 14; i += 1) {
    const sx = (i * 173) % 1280;
    const sy = (i * 47) % 130;
    ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Drifting clouds.
  ctx.fillStyle = 'rgba(46, 32, 72, 0.55)';
  drawCloud(ctx, 180 + t * 6, 90, 1.2);
  drawCloud(ctx, 700 + t * 4, 60, 0.9);
  drawCloud(ctx, 1080 + t * 5, 140, 1.0);

  // The sea: layered bands with slow rolling wave lines.
  const sea = ctx.createLinearGradient(0, 340, 0, 470);
  sea.addColorStop(0, '#e8a35c');
  sea.addColorStop(0.25, '#7a5a7a');
  sea.addColorStop(0.6, '#2e4a6b');
  sea.addColorStop(1, '#1d3247');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 340, 1280, 130);
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const y = 360 + row * 26 + Math.sin(x * 0.02 + t * 1.4 + row * 2) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Distant headland, dark against the sea.
  ctx.fillStyle = '#241d3d';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(120, 330, 260, 395);
  ctx.quadraticCurveTo(340, 430, 420, 400);
  ctx.lineTo(420, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();

  // Gulls wheeling over the water.
  ctx.strokeStyle = '#f3ead2';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i += 1) {
    const gx = 260 + i * 130 + Math.sin(t * 0.7 + i * 2) * 26;
    const gy = 120 + i * 34 + Math.cos(t * 0.9 + i) * 10;
    const flap = Math.sin(t * 6 + i * 3) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 12, gy + flap);
    ctx.stroke();
  }

  // The cliff: a great grassy bluff the path climbs, lighthouse at its crown.
  ctx.fillStyle = '#3d2f45';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 470);
  ctx.quadraticCurveTo(300, 430, 560, 470);
  ctx.quadraticCurveTo(820, 500, 1280, 440);
  ctx.lineTo(1280, 600);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a6b3a';
  ctx.beginPath();
  ctx.moveTo(0, 490);
  ctx.quadraticCurveTo(300, 445, 560, 478);
  ctx.quadraticCurveTo(820, 505, 1280, 448);
  ctx.lineTo(1280, 470);
  ctx.quadraticCurveTo(820, 525, 560, 495);
  ctx.quadraticCurveTo(300, 462, 0, 505);
  ctx.closePath();
  ctx.fill();

  // The winding path, pale gravel catching the last light.
  ctx.fillStyle = '#c9a878';
  ctx.beginPath();
  ctx.moveTo(80, 600);
  ctx.quadraticCurveTo(320, 540, 560, 580);
  ctx.quadraticCurveTo(820, 610, 1080, 560);
  ctx.lineTo(1080, 600);
  ctx.quadraticCurveTo(820, 625, 560, 600);
  ctx.quadraticCurveTo(320, 575, 80, 600);
  ctx.closePath();
  ctx.fill();

  drawRowboat(ctx, state);
  drawSeaChest(ctx, state);
  drawLighthouse(ctx, state);
  drawPip(ctx, state);
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(((x % 1400) + 1400) % 1400 - 60, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.ellipse(0, 0, 70, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(45, 6, 55, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(-48, 8, 50, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The old rowboat beached on the grass, where the brass key hides.
function drawRowboat(ctx, state) {
  const t = state.time;
  ctx.save();
  ctx.translate(250, 545);
  ctx.rotate(Math.sin(t * 0.8) * 0.008);
  // Hull.
  ctx.fillStyle = '#6e3b22';
  ctx.beginPath();
  ctx.moveTo(-95, 0);
  ctx.quadraticCurveTo(-70, 34, 0, 36);
  ctx.quadraticCurveTo(70, 34, 95, 0);
  ctx.lineTo(78, -8);
  ctx.quadraticCurveTo(0, 12, -78, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a4f2e';
  ctx.fillRect(-70, -8, 140, 8);
  // Planks and a coiled rope.
  ctx.strokeStyle = '#4a2712';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, -6);
  ctx.lineTo(-30, 30);
  ctx.moveTo(30, -6);
  ctx.lineTo(20, 30);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(35, 8, 14, 0, Math.PI * 2);
  ctx.stroke();
  // The key's hiding place is painted in the boat's shadow, not the key itself.
  ctx.restore();
}

// The sea-chest by the lighthouse door, locked until the brass key turns.
function drawSeaChest(ctx, state) {
  const open = state.stage >= 2;
  ctx.save();
  ctx.translate(800, 560);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 62, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(-58, -8, 116, 40);
  // Lid: shut, or thrown open.
  ctx.fillStyle = '#6e4a26';
  if (open) {
    ctx.save();
    ctx.translate(-58, -8);
    ctx.rotate(-1.9);
    ctx.fillRect(0, -26, 116, 26);
    ctx.restore();
    // Golden glow of the oil can inside.
    const glow = ctx.createRadialGradient(0, -6, 2, 0, -6, 46);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.8)');
    glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -6, 46, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-58, -8);
    ctx.lineTo(-58, -22);
    ctx.quadraticCurveTo(0, -38, 58, -22);
    ctx.lineTo(58, -8);
    ctx.closePath();
    ctx.fill();
  }
  // Iron bands and a brass lock.
  ctx.fillStyle = '#2e2e34';
  ctx.fillRect(-48, -8, 10, 40);
  ctx.fillRect(38, -8, 10, 40);
  ctx.fillStyle = open ? '#8a6d1d' : '#c9a227';
  ctx.beginPath();
  ctx.arc(0, -2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2e34';
  ctx.beginPath();
  ctx.arc(0, -2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The lighthouse: white and rust-red stripes, the dark lamp room on top,
// the wooden door at its foot, glowing windows.
function drawLighthouse(ctx, state) {
  ctx.save();
  ctx.translate(1060, 0);
  // Tower, slightly tapered, striped.
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(-52, 560);
  ctx.lineTo(-34, 130);
  ctx.lineTo(34, 130);
  ctx.lineTo(52, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath();
  ctx.moveTo(-46, 440);
  ctx.lineTo(-40, 340);
  ctx.lineTo(40, 340);
  ctx.lineTo(46, 440);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-38, 240);
  ctx.lineTo(-34, 150);
  ctx.lineTo(34, 150);
  ctx.lineTo(38, 240);
  ctx.closePath();
  ctx.fill();
  // Windows, warm against the dusk.
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(-14, 380, 12, 20);
  ctx.fillRect(2, 380, 12, 20);
  ctx.fillRect(-14, 280, 12, 18);
  ctx.fillRect(2, 280, 12, 18);
  // Lamp room: dark glass, unlit until the end.
  const lit = state.stage >= 6;
  ctx.fillStyle = '#1d1d28';
  ctx.fillRect(-40, 84, 80, 46);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3a4a';
  ctx.fillRect(-32, 90, 64, 34);
  if (lit) {
    const beam = ctx.createRadialGradient(0, 107, 4, 0, 107, 90);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.9)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(0, 107, 90, 0, Math.PI * 2);
    ctx.fill();
  }
  // Roof and railing.
  ctx.fillStyle = '#2e2e34';
  ctx.beginPath();
  ctx.moveTo(-48, 84);
  ctx.lineTo(0, 52);
  ctx.lineTo(48, 84);
  ctx.closePath();
  ctx.fill();
  // Door at the foot.
  ctx.fillStyle = '#4a2e1e';
  ctx.fillRect(-24, 480, 48, 80);
  ctx.fillStyle = '#6e4a26';
  ctx.fillRect(-19, 485, 38, 75);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(12, 522, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2e34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 485);
  ctx.lineTo(0, 560);
  ctx.stroke();
  ctx.restore();
}

// Pip the cat, sitting by the door, tail curled, watching the gulls.
function drawPip(ctx, state) {
  const t = state.time;
  const x = 930;
  const y = 585;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.25, 1.25);
  // Tail, swaying slowly.
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-34, -2 + Math.sin(t * 1.6) * 4, -30, -22 + Math.sin(t * 1.6) * 4);
  ctx.stroke();
  // Body: a sitting loaf.
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.ellipse(0, -14, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with pointed ears.
  ctx.beginPath();
  ctx.arc(0, -36, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11, -44);
  ctx.lineTo(-8, -56);
  ctx.lineTo(-2, -46);
  ctx.closePath();
  ctx.moveTo(11, -44);
  ctx.lineTo(8, -56);
  ctx.lineTo(2, -46);
  ctx.closePath();
  ctx.fill();
  // White chest and amber eyes.
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.ellipse(2, -18, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(-5, -37, 2.4, 0, Math.PI * 2);
  ctx.arc(5, -37, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Blinking.
  if (Math.sin(t * 0.7) > 0.97) {
    ctx.strokeStyle = '#3a3a44';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -37);
    ctx.lineTo(-2, -37);
    ctx.moveTo(2, -37);
    ctx.lineTo(8, -37);
    ctx.stroke();
  }
  ctx.restore();
}

// --- The lamp room ---------------------------------------------------------

function drawLampRoom(ctx, state) {
  const t = state.time;
  // Stone walls, warm in the lamplight that is not yet there.
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#4a3a4a');
  wall.addColorStop(1, '#2c2230');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 600);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 70 + row * 78);
    ctx.lineTo(1280, 70 + row * 78);
    ctx.stroke();
    for (let x = (row % 2) * 90; x < 1280; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, 70 + row * 78);
      ctx.lineTo(x, 148 + row * 78);
      ctx.stroke();
    }
  }
  // Round window: the storm sea outside.
  ctx.save();
  ctx.translate(1050, 190);
  ctx.fillStyle = '#1d3247';
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.arc(0, 20, 70, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-60, 30);
  ctx.quadraticCurveTo(-20, 18 + Math.sin(t * 1.5) * 4, 20, 30);
  ctx.quadraticCurveTo(50, 38, 60, 28);
  ctx.stroke();
  ctx.strokeStyle = '#2e2e34';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-78, 0);
  ctx.lineTo(78, 0);
  ctx.moveTo(0, -78);
  ctx.lineTo(0, 78);
  ctx.stroke();
  ctx.restore();

  // The keeper's coat on its peg, by the stairs.
  ctx.save();
  ctx.translate(230, 300);
  ctx.fillStyle = '#2e2e34';
  ctx.fillRect(-6, -140, 12, 10);
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.moveTo(-10, -130);
  ctx.quadraticCurveTo(-52, -60, -44, 90);
  ctx.lineTo(44, 90);
  ctx.quadraticCurveTo(52, -60, 10, -130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24344a';
  ctx.fillRect(-10, -120, 20, 200);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(0, -40, 4, 0, Math.PI * 2);
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.arc(0, 40, 4, 0, Math.PI * 2);
  ctx.fill();
  // The matchbox peeks from the pocket until it is taken.
  if (state.stage < 4) {
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(14, 34, 26, 20);
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(14, 34, 26, 7);
  }
  ctx.restore();

  // The great lamp: brass and glass on its pedestal, the heart of the room.
  drawGreatLamp(ctx, state);

  // The stairs back down, a dark doorway at the right.
  ctx.save();
  ctx.translate(1130, 470);
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(-55, -90, 110, 130);
  ctx.fillStyle = '#6e4a26';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(-55, -90 + i * 32, 110 - i * 12, 10);
  }
  ctx.restore();

  // Wooden floor.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 540, 1280, 60);
  ctx.fillStyle = '#5a4028';
  for (let x = 0; x < 1280; x += 130) {
    ctx.fillRect(x, 540, 4, 60);
  }
}

function drawGreatLamp(ctx, state) {
  const t = state.time;
  const lit = state.stage >= 6;
  const filled = state.stage >= 5;
  ctx.save();
  ctx.translate(640, 330);
  // Pedestal.
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(-70, 130, 140, 30);
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(-50, 96, 100, 36);
  // Brass base and oil reservoir.
  ctx.fillStyle = '#8a6d1d';
  ctx.beginPath();
  ctx.ellipse(0, 96, 58, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.ellipse(0, 88, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Oil level, visible through the glass once filled.
  if (filled) {
    ctx.fillStyle = 'rgba(212, 160, 60, 0.85)';
    ctx.fillRect(-38, 52, 76, 26);
  }
  // Glass chamber.
  ctx.fillStyle = lit ? 'rgba(255, 233, 168, 0.95)' : 'rgba(200, 215, 230, 0.28)';
  ctx.beginPath();
  ctx.moveTo(-42, 88);
  ctx.quadraticCurveTo(-52, 20, -30, -6);
  ctx.lineTo(30, -6);
  ctx.quadraticCurveTo(52, 20, 42, 88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6d1d';
  ctx.lineWidth = 3;
  ctx.stroke();
  // The flame, dancing once lit.
  if (lit) {
    const flicker = Math.sin(t * 11) * 3 + Math.sin(t * 23) * 1.5;
    const glow = ctx.createRadialGradient(0, 40, 4, 0, 40, 150);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.85)');
    glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 40, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(0, 78);
    ctx.quadraticCurveTo(-16 + flicker, 50, 0, 12);
    ctx.quadraticCurveTo(16 + flicker, 50, 0, 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(0, 74);
    ctx.quadraticCurveTo(-8, 56, 0, 34);
    ctx.quadraticCurveTo(8, 56, 0, 74);
    ctx.closePath();
    ctx.fill();
  }
  // Brass cap and chimney.
  ctx.fillStyle = '#8a6d1d';
  ctx.fillRect(-34, -22, 68, 16);
  ctx.fillStyle = '#6e5518';
  ctx.fillRect(-14, -58, 28, 38);
  // The beam, sweeping the sea through the lamp-room windows once lit.
  if (lit) {
    const angle = Math.sin(t * 0.5) * 0.5;
    ctx.save();
    ctx.translate(0, 40);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 420, 0);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.55)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(420, -70);
    ctx.lineTo(420, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// --- Hotspot glow ------------------------------------------------------------

// A pulsing golden ring and a small label above a hotspot, so every usable
// spot reads as usable at a glance. The keyboard-focused spot gets a brighter
// ring and its label is always shown; hovered spots glow a little harder.
export function drawHotspotGlow(ctx, hotspot, state, isFocused) {
  const t = state.time;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3 + hotspot.x * 0.01);
  const hovered = state.hoveredHotspot === hotspot.id;
  const alpha = isFocused ? 0.95 : 0.45 + pulse * 0.35 + (hovered ? 0.2 : 0);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 217, 119, ${alpha})`;
  ctx.lineWidth = isFocused ? 4 : 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, hotspot.r + 6 + pulse * 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(255, 217, 119, ${0.25 + pulse * 0.2})`;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, hotspot.r, 0, Math.PI * 2);
  ctx.fill();
  // Label pill above the ring.
  ctx.font = 'bold 14px Georgia, serif';
  const label = hotspot.label;
  const width = ctx.measureText(label).width + 20;
  const lx = Math.max(8, Math.min(1280 - width - 8, hotspot.x - width / 2));
  const ly = hotspot.y - hotspot.r - 34;
  ctx.fillStyle = 'rgba(16, 12, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, width, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 119, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + width / 2, ly + 13);
  ctx.restore();
}
