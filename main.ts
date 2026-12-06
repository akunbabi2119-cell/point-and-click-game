// main.ts — hands The Lantern Keeper in. Node 22, standard library only.
//
// It copies this folder's game/ and screenshots/ to the output directory
// (/output in the grader, or $MAKEFUN_OUTPUT_DIR when set locally) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts, the
// kit's library. The program runs twice in the grader and both runs must
// write the same bytes, so it does nothing time- or order-dependent: the
// copies are plain file copies and the dossier is built from the copied tree.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: the dossier text cap shapes the bytes, the
// rest refuse an entry the scorer would refuse, so fail here first.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(root: string): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      const st = statSync(path);
      entries += 1;
      if (st.isDirectory()) walk(path);
      else bytes += st.size;
    }
  };
  walk(root);
  return { entries, bytes };
}

// A quick, plain-language pre-flight over the copied tree, so a local run
// explains a refusal instead of only printing the library's first error.
function preflight(out: string): string[] {
  const problems: string[] = [];
  const gameDir = join(out, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push('game/index.html is missing');
  }
  if (existsSync(gameDir)) {
    const tree = countTree(gameDir);
    if (tree.entries > caps.game_max_files) {
      problems.push(`game/ holds ${tree.entries} entries (max ${caps.game_max_files})`);
    }
    if (tree.bytes > caps.game_max_bytes) {
      problems.push(`game/ is ${tree.bytes} bytes (max ${caps.game_max_bytes})`);
    }
  }
  const shotsDir = join(out, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .sort();
    const maxShots = caps.screenshots?.max ?? DOSSIER_MAX_IMAGES;
    const maxShotBytes = caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES;
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > maxShots) {
      problems.push(`screenshots/ holds ${shots.length} images (max ${maxShots})`);
    }
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > maxShotBytes) {
        problems.push(`screenshots/${name} is ${size} bytes (max ${maxShotBytes})`);
      }
    }
  }
  return problems;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`wrote ${join(outDir, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const found = preflight(outDir);
  const lines = found.length > 0 ? found : ['(no pre-flight problem found)'];
  console.error(
    [
      'main.ts: no dossier.json written: buildDossier refuses this entry:',
      ...lines.map((line) => `  ${line}`),
      `(buildDossier stopped at the first it met: ${err.message})`,
    ].join('\n'),
  );
  process.exitCode = 1;
}
