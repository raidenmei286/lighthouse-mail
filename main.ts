// The Last Lighthouse Mail — make.fun entry point.
//
// Run with Node 22:  node main.ts
// Copies the playable game (game/) and its screenshots (screenshots/) from
// this repository into the output directory named by MAKEFUN_OUTPUT_DIR
// (default /output), then writes dossier.json there with the vendored
// buildDossier, so the entry can be checked and judged as handed in.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

if (outDir === repoRoot) {
  throw new Error('main.ts: MAKEFUN_OUTPUT_DIR must not be the repository root itself');
}

function copyTree(name: string): number {
  const from = join(repoRoot, name);
  if (!existsSync(from)) {
    throw new Error(`main.ts: expected ${name}/ in the repository root (${repoRoot})`);
  }
  cpSync(from, join(outDir, name), { recursive: true });
  return countFiles(join(outDir, name));
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

mkdirSync(outDir, { recursive: true });
const gameFiles = copyTree('game');
const shotFiles = copyTree('screenshots');

const dossier = buildDossier(outDir, { text_max_bytes: 1024 * 1024 });
const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);
if (!existsSync(dossierPath) || statSync(dossierPath).size === 0) {
  throw new Error('main.ts: dossier.json was not written');
}

console.log(`The Last Lighthouse Mail: ${gameFiles} game files, ${shotFiles} screenshots and dossier.json (${dossier.length} bytes) written to ${outDir}`);
