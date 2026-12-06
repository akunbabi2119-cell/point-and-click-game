// dialogue.js — the dialogue bar along the bottom of the screen and the lines
// the characters say. Pip the cat remembers the evening: his line is chosen
// from the game's stage, so talking to him again after each puzzle step says
// something new. Mira's lines answer what the player just did.

import { pipLine, say } from './state.js';

export const BAR = { y: 652, height: 68 };

// Draw the dialogue bar: speaker name in gold, the line in warm white.
export function drawDialogueBar(ctx, state) {
  const { y, height } = BAR;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 12, 24, 0.92)';
  ctx.fillRect(0, y, 1280, height);
  ctx.fillStyle = '#c8a86a';
  ctx.fillRect(0, y, 1280, 2);
  ctx.fillStyle = '#ffd977';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(state.dialogue.speaker, 24, y + 10);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, state.dialogue.text, 24, y + 32, 1232, 22);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, lineY);
}

// What Pip says when Mira talks to him, remembering the stage she is at.
export function talkToPip(state) {
  say(state, 'Pip the cat', pipLine(state));
}

// Mira's short reactions, used by the puzzle actions.
export function miraReacts(state, text) {
  say(state, 'Mira', text);
}
