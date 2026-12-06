// character.js — Mira, the lighthouse keeper's apprentice, drawn on canvas:
// a small figure in a mustard-yellow rain cloak with a hood, read by silhouette
// against the dusk. She walks to where the player clicks, with a gentle bob
// and swinging cloak, and turns to face the way she is going.

const WALK_SPEED = 260; // canvas pixels per second

export function sendMiraTo(state, x) {
  const mira = state.mira;
  mira.targetX = Math.max(60, Math.min(1220, x));
  if (Math.abs(mira.targetX - mira.x) > 4) {
    mira.walking = true;
    mira.facing = mira.targetX > mira.x ? 1 : -1;
  }
}

export function updateMira(state, dt, onStep) {
  const mira = state.mira;
  if (!mira.walking) return;
  const distance = mira.targetX - mira.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(distance) <= step) {
    mira.x = mira.targetX;
    mira.walking = false;
    mira.step = 0;
    return;
  }
  mira.x += Math.sign(distance) * step;
  const before = Math.floor(mira.step);
  mira.step += dt * 9;
  if (onStep && Math.floor(mira.step) !== before) onStep();
}

// Mira at canvas point (x, y): y is the ground under her boots.
export function drawMira(ctx, state) {
  const mira = state.mira;
  const bob = mira.walking ? Math.abs(Math.sin(mira.step)) * 3 : Math.sin(state.time * 1.5) * 1;
  const x = mira.x;
  const y = mira.y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(mira.facing, 1);

  // Soft shadow on the ground.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots.
  const legSwing = mira.walking ? Math.sin(mira.step) * 7 : 0;
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-9 + legSwing, -16, 8, 16);
  ctx.fillRect(2 - legSwing, -16, 8, 16);

  // Rain cloak: mustard yellow, flaring to the ground, swinging as she walks.
  const sway = mira.walking ? Math.sin(mira.step) * 4 : 0;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.quadraticCurveTo(-20 + sway, -30, -17 + sway, -4);
  ctx.lineTo(17 + sway, -4);
  ctx.quadraticCurveTo(20 + sway, -30, 6, -62);
  ctx.closePath();
  ctx.fill();
  // Cloak shading and clasp.
  ctx.fillStyle = '#b9832f';
  ctx.beginPath();
  ctx.moveTo(6, -62);
  ctx.quadraticCurveTo(20 + sway, -30, 17 + sway, -4);
  ctx.lineTo(8, -4);
  ctx.quadraticCurveTo(10, -30, 2, -62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.arc(0, -56, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Hooded head: hood in cloak yellow, face a warm patch in shadow.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, -72, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -71, 8, -0.6, Math.PI * 0.9);
  ctx.fill();
  // A wisp of dark hair under the hood.
  ctx.fillStyle = '#4a2e1e';
  ctx.beginPath();
  ctx.arc(2, -80, 6, Math.PI * 0.9, Math.PI * 1.9);
  ctx.fill();

  // Her hand lantern, swinging at her side, glowing warm.
  const swing = mira.walking ? Math.sin(mira.step) * 5 : Math.sin(state.time * 2) * 1.5;
  ctx.save();
  ctx.translate(20, -30);
  ctx.rotate(swing * 0.04);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  glow.addColorStop(0, 'rgba(255, 200, 90, 0.55)');
  glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-5, -9, 10, 18);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(-3, -6, 6, 12);
  ctx.restore();

  ctx.restore();
}
