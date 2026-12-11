/**
 * Garde-fou : le build Vercel doit passer par `npm run build`, pas par `ng build`.
 * Run: `npm run test:scripts` (or `node --test "scripts/lib/*.test.mjs"`).
 *
 * Le preset Angular de Vercel lance `ng build`, ce qui saute le hook `prebuild`
 * (index du blog, offres /jobs, calendrier des versions d'Angular). Constat du
 * 11/12/2026 dans le journal du build de production du 08/12 : aucune ligne
 * `[versions-angular]`, et `fetchedAt` resté au 03/11/2026 malgré les rebuilds.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const frontRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const readJson = (file) => JSON.parse(readFileSync(join(frontRoot, file), 'utf-8'));

test('vercel.json lance le script npm build, donc son hook prebuild', () => {
  const vercelConfig = readJson('vercel.json');
  assert.equal(vercelConfig.buildCommand, 'npm run build');
});

test('le hook prebuild régénère blog, offres et versions d\'Angular', () => {
  const { scripts } = readJson('package.json');
  for (const generator of ['generate-blog-index.mjs', 'generate-jobs-data.mjs', 'generate-angular-releases.mjs']) {
    assert.ok(scripts.prebuild.includes(generator), `prebuild ne lance plus ${generator}`);
  }
  assert.equal(scripts.build.startsWith('ng build'), true);
});
