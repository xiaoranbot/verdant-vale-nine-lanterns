// Verdant Vale — The Nine Lanterns entrypoint (Node 22, standard library only).
// A complete canvas open world: 7 regions, 12 landmarks, 18 named neighbours,
// 12 quests, 9 lanterns, travel on foot, by horse and by reed boat, day and
// night, weather, combat, a full map and a quest journal. No network requests.
// This program copies game/ and screenshots/ to the output directory and
// writes dossier.json with the vendored make.fun library. It never deletes
// the output directory itself (it may be a mount point).
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const TITLE = 'Verdant Vale — The Nine Lanterns';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
console.log(TITLE + ': handing in game/ and screenshots/ to ' + out);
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
try {
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(TITLE + ': dossier written — 7 regions, 12 quests, 9 lanterns');
} catch (err) {
if (!(err instanceof DossierError)) throw err;
console.error(String(err));
process.exitCode = 1;
}
