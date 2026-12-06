[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/akunbabi2119-cell/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/akunbabi2119-cell/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Built for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

# The Lantern Keeper

A point-and-click adventure game, built for the make.fun bounty
“Make the best point and click game”.

## The story

Mira, a young lighthouse keeper’s apprentice, arrives at the cliffside
lighthouse as a storm gathers over the sea. The great lamp has gone out,
and no ship will find the coast tonight unless she relights it before dark.
Pip the cat sits by the door and watches — and remembers everything she does.

## How to play

Click anywhere on the ground and Mira walks there. Click a glowing hotspot
and she walks over and uses it. The golden rings pulse around everything
usable; hover to see its name, or press **Tab** to cycle through the spots
and **Enter** to use the one you picked. Click an item in your pack to hold
it, and click it again to put it away. Press **M** to mute the sounds.

All sound is synthesized in the browser with the Web Audio API — there are
no audio files and no network requests. All art is drawn in code on canvas.

## The puzzles, in story order

1. **The old rowboat** — something brass glints under its rope: the key.
2. **The sea-chest** — the key unlocks it; inside is a full can of lamp oil.
3. **The lighthouse door** — leads up into the lamp room.
4. **The keeper’s coat** — matches hide in its pocket.
5. **The great lamp** — pour in the oil, strike a match, and light the night.

Talk to Pip the cat at any point: what he says changes after every step,
because he remembers what you have done.

## Files

- `game/index.html` — the page that loads the game (works offline).
- `game/src/main.js` — boot, game loop, mouse and keyboard input.
- `game/src/scene.js` — the painted cliffside and lamp-room scenes.
- `game/src/character.js` — Mira: walking, turning, and drawing.
- `game/src/puzzles.js` — hotspots and the puzzle state machine.
- `game/src/inventory.js` — the pack strip and the drawn item icons.
- `game/src/dialogue.js` — the dialogue bar and Pip’s remembered lines.
- `game/src/state.js` — game state, inventory, and progress flags.
- `game/src/audio.js` — synthesized sound effects (Web Audio only).
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json` with the kit’s `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game, taken in a browser.

## Play it

Serve `game/` with any static server, for example:

```sh
cd game && python3 -m http.server 8080
```

then open <http://localhost:8080> in desktop Chrome.

## License

MIT — see `LICENSE`.
