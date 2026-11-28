// black-friday-deal-finder-01 source-bundle builder (Node 22, standard library only).
// It copies this directory's app/ and screenshots/ into the output directory, then writes
// the canonical dossier.json the grader reads. Nothing here touches the network.
// Every step is deterministic: the same files always produce the same dossier bytes.
// No network and no clocks: output is a pure function of the files in this repository.
// Order of work: make the output folder, copy app, copy screenshots, write the dossier.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy is by-path: every counted file under app/ lands in the output unchanged.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier schema and caps are unchanged; the vendor helper computes every figure.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`dossier.json ${dossier.byteLength} bytes`);
