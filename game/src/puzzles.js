// puzzles.js — the hotspots of each scene and the puzzle state machine.
// Every puzzle is solved from the story, in order: the brass key hides in the
// old rowboat, it unlocks the sea-chest, the chest holds the oil can, the
// keeper's coat holds the matches, the oil fills the lamp, and a struck match
// lights it. Clicking a hotspot first walks Mira to it, then the action runs.

import {
  SCENE_CLIFF,
  SCENE_LAMP_ROOM,
  STAGE,
  WALK_TO,
  giveItem,
  hasItem,
  say,
  setHint,
} from './state.js';
import { miraReacts, talkToPip } from './dialogue.js';

// One hotspot: where it is, what it is called, where Mira stands to use it,
// and what happens when she gets there. `when` hides a hotspot once its job
// is done, so the scene always shows only what still matters.
function hotspot(id, label, x, y, r, when, action) {
  return { id, label, x, y, r, when, action, walkTo: WALK_TO[id] };
}

export function hotspotsFor(state) {
  if (state.scene === SCENE_LAMP_ROOM) {
    return [
      hotspot('coat', 'Keeper’s Coat', 230, 330, 62, () => state.stage < 4, (s, fx) => {
        giveItem(s, 'matches');
        s.stage = STAGE.HAS_MATCHES;
        fx.pickup();
        miraReacts(s, 'Matches, dry as bone. The keeper always kept them in his coat pocket.');
        setHint(s, 'The lamp needs oil first. Pour the oil can into the lamp.');
      }),
      hotspot('lamp', 'The Great Lamp', 640, 360, 110, () => true, (s, fx) => {
        lightTheLamp(s, fx);
      }),
      hotspot('lampWindow', 'Storm Window', 1050, 190, 80, () => true, (s, fx) => {
        fx.click();
        miraReacts(s, 'Rain lashes the glass. Out there the sea is black as ink — no light at all.');
      }),
      hotspot('stairs', 'Stairs Down', 1130, 470, 70, () => true, (s, fx) => {
        s.scene = SCENE_CLIFF;
        s.mira.x = 1005;
        s.mira.targetX = 1005;
        s.mira.y = 585;
        fx.click();
        miraReacts(s, 'Back outside. The wind is picking up — I must hurry.');
      }),
    ].filter((h) => h.when());
  }

  return [
    hotspot('rowboat', 'Old Rowboat', 250, 545, 95, () => state.stage < 1, (s, fx) => {
      giveItem(s, 'key');
      s.stage = STAGE.HAS_KEY;
      fx.pickup();
      miraReacts(s, 'Something glints under the rope — a brass key! The sea-chest, maybe?');
      setHint(s, 'A brass key! Try it on the sea-chest by the lighthouse door.');
    }),
    hotspot('chest', 'Sea-Chest', 800, 560, 70, () => state.stage < 2, (s, fx) => {
      if (!hasItem(s, 'key')) {
        fx.denied();
        miraReacts(s, 'Locked tight. The lock is brass, old as the lighthouse itself. I need a key.');
        return;
      }
      giveItem(s, 'oilcan');
      s.stage = STAGE.CHEST_OPEN;
      fx.unlock();
      miraReacts(s, 'It opens! Inside: a full can of lamp oil, wrapped in sailcloth.');
      setHint(s, 'Oil can in hand. Go through the lighthouse door to the lamp room.');
    }),
    hotspot('pip', 'Pip the Cat', 930, 585, 55, () => true, (s, fx) => {
      fx.meow();
      talkToPip(s);
    }),
    hotspot('door', 'Lighthouse Door', 1060, 520, 70, () => true, (s, fx) => {
      if (s.stage < 2) {
        fx.denied();
        miraReacts(s, 'The door is shut against the storm. First I should gather what the lamp needs.');
        setHint(s, 'Something glints in the old rowboat. Look there first.');
        return;
      }
      s.scene = SCENE_LAMP_ROOM;
      s.stage = Math.max(s.stage, STAGE.INSIDE);
      s.mira.x = 640;
      s.mira.targetX = 640;
      s.mira.y = 600;
      fx.unlock();
      miraReacts(s, 'Inside at last. The great lamp stands dark above me — and there hangs the keeper’s coat.');
      setHint(s, 'Search the keeper’s coat, then tend the great lamp.');
    }),
    hotspot('gulls', 'Gulls', 420, 140, 70, () => true, (s, fx) => {
      fx.click();
      miraReacts(s, 'The gulls wheel home before the storm. Soon no ship will see this coast without our light.');
    }),
  ].filter((h) => h.when());
}

// The lamp's own little state machine: dry, then filled, then lit.
function lightTheLamp(state, fx) {
  if (state.stage >= STAGE.LIT) {
    miraReacts(state, 'The lamp burns bright and steady. The beam sweeps the sea — home is safe tonight.');
    return;
  }
  if (state.stage < STAGE.HAS_MATCHES && !hasItem(state, 'matches')) {
    if (!hasItem(state, 'oilcan') && state.stage < STAGE.LAMP_FILLED) {
      fx.denied();
      miraReacts(state, 'The great lamp stands dark and dry. It needs oil first — and then a spark.');
      setHint(state, 'The oil can is somewhere in the sea-chest outside.');
      return;
    }
  }
  if (state.stage < STAGE.LAMP_FILLED) {
    if (!hasItem(state, 'oilcan')) {
      fx.denied();
      miraReacts(state, 'The lamp is dry as dust. I need lamp oil before anything will burn.');
      return;
    }
    state.stage = STAGE.LAMP_FILLED;
    fx.pickup();
    miraReacts(state, 'Glug, glug… the reservoir fills with golden oil. Now — a spark.');
    setHint(state, 'The lamp is full. Strike a match on the lamp to light it.');
    return;
  }
  if (!hasItem(state, 'matches')) {
    fx.denied();
    miraReacts(state, 'Full of oil, but I have nothing to light it with. The keeper’s coat, perhaps?');
    setHint(state, 'Matches hide in the keeper’s coat by the stairs.');
    return;
  }
  state.stage = STAGE.LIT;
  state.won = true;
  state.winTime = state.time;
  fx.strikeMatch();
  setTimeout(() => fx.lampLit(), 250);
  setTimeout(() => fx.win(), 700);
  say(state, 'Mira', 'It catches! The great lamp burns again — its beam sweeps the storm sea!');
  setHint(state, 'The light is lit. Click anywhere to play again.');
}

// Which hotspot (if any) sits under a canvas point in the current scene.
export function hotspotAtPoint(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Run a hotspot's action after Mira arrives. Returns true when an action ran.
export function useHotspot(state, hotspot, fx) {
  if (!hotspot) return false;
  hotspot.action(state, fx);
  return true;
}
