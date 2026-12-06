// state.js — the single source of truth for a play session of The Lantern Keeper.
// Holds the scene, Mira's position, the inventory, the puzzle flags, the current
// dialogue line and the input focus. Progress lives only in memory: a fresh page
// load starts a fresh evening, which keeps the game deterministic for screenshots.

export const SCENE_CLIFF = 'cliff';
export const SCENE_LAMP_ROOM = 'lamp';

export const STAGE = {
  ARRIVAL: 0, // just arrived, nothing found yet
  HAS_KEY: 1, // brass key found in the rowboat
  CHEST_OPEN: 2, // sea-chest unlocked, oil can taken
  INSIDE: 3, // inside the lamp room
  HAS_MATCHES: 4, // matches taken from the keeper's coat
  LAMP_FILLED: 5, // lamp filled with oil
  LIT: 6, // the great lamp burns again
};

// Where Mira walks when she is sent to a hotspot, per hotspot id.
export const WALK_TO = {
  rowboat: { x: 300, y: 585 },
  chest: { x: 760, y: 590 },
  door: { x: 1005, y: 585 },
  pip: { x: 880, y: 595 },
  gulls: { x: 420, y: 585 },
  coat: { x: 300, y: 610 },
  lamp: { x: 640, y: 600 },
  lampWindow: { x: 1000, y: 610 },
  stairs: { x: 1120, y: 615 },
};

export function createState() {
  return {
    scene: SCENE_CLIFF,
    stage: STAGE.ARRIVAL,
    won: false,
    // Mira starts on the cliff path, halfway between the rowboat and the door.
    mira: { x: 620, y: 585, targetX: 620, walking: false, facing: 1, step: 0 },
    // She arrives carrying her own hand lantern and the keeper's notebook.
    inventory: ['lantern', 'notebook'],
    selectedItem: null,
    hoveredHotspot: null,
    focusedHotspot: 0, // keyboard focus: Tab cycles, Enter uses
    mouse: { x: -1, y: -1 },
    dialogue: {
      speaker: 'Mira',
      text: 'The storm is coming. I have to relight the great lamp before dark.',
    },
    // Transient hint shown at the right end of the inventory strip.
    hint: 'Click a glowing spot to walk there. Tab cycles spots, Enter uses one.',
    time: 0,
    winTime: 0,
  };
}

export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at >= 0) state.inventory.splice(at, 1);
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function setHint(state, hint) {
  state.hint = hint;
}

// Pip remembers how far the evening has gone: his line follows the stage.
export function pipLine(state) {
  switch (state.stage) {
    case STAGE.ARRIVAL:
      return 'Mrrp. The old rowboat smells of fish and secrets, little keeper.';
    case STAGE.HAS_KEY:
      return 'A brass key! The sea-chest by the door has waited years for it.';
    case STAGE.CHEST_OPEN:
      return 'Oil for the lamp, yes. But a lamp needs a spark too, little keeper.';
    case STAGE.INSIDE:
      return 'The keeper’s coat hangs by the stairs. He always kept matches in it.';
    case STAGE.HAS_MATCHES:
      return 'Matches! Now fill the lamp, strike one, and mind your whiskers.';
    case STAGE.LAMP_FILLED:
      return 'The lamp is full. Strike a match, little keeper. Light the night.';
    case STAGE.LIT:
      return 'Purrr. The beam is back. The gulls can find their way home.';
    default:
      return 'Mrrp.';
  }
}
