// Twin Lanterns hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file to /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the vendored make.fun library, unchanged.
// Deterministic: same repository bytes in, same output bytes out.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);

// Output check: the hand-in must carry the game, 3-4 screenshots and a
// dossier that names them; fail loudly here rather than at the gate.
import { readdirSync, statSync } from 'node:fs';
const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
if (!existsSync(join(out, 'game', 'index.html'))) throw new Error('game/index.html missing from output');
if (shots.length < 3 || shots.length > 4) throw new Error(`expected 3-4 screenshots, got ${shots.length}`);
for (const s of shots) {
  if (statSync(join(out, 'screenshots', s)).size > caps.screenshots.max_bytes) {
    throw new Error(`screenshot ${s} over ${caps.screenshots.max_bytes} bytes`);
  }
}
console.log(`twin-lanterns: dossier ${dossier.length} bytes, ${shots.length} screenshots, output checked at ${out}`);
