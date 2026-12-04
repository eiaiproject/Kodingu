import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const worker = new URL('sw.js', root);
const source = await readFile(worker, 'utf8');
const shell = [...source.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
const fingerprintBlock = /const RELEASE_HASHES = \{[\s\S]*?\n\};/;
const readings = (await readdir(new URL('lessons/', root)))
  .filter((name) => /^(?:html|css|js)-\d{2}\.html$/.test(name)).map((name) => 'lessons/' + name);
const modules = (await readdir(new URL('assets/js/data/lessons/', root)))
  .filter((name) => /^(?:html|css|js)-\d{2}\.js$/.test(name)).map((name) => 'assets/js/data/lessons/' + name);
const paths = [...new Set([...shell, ...readings, ...modules, 'notes/field-notes.html'])].sort((a, b) => a.localeCompare(b));
const fingerprints = Object.fromEntries(await Promise.all(paths.map(async (path) => {
  const bytes = await readFile(new URL(path, root));
  // Match Git's blob identifier; this is release consistency, not a signature.
  const hash = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  return [path, hash];
})));
const generated = 'const RELEASE_HASHES = ' + JSON.stringify(fingerprints, null, 2) + ';';
assert.match(source, fingerprintBlock, 'release fingerprint block exists');
if (process.argv.includes('--write')) {
  await writeFile(worker, source.replace(fingerprintBlock, generated));
  console.log('Updated ' + paths.length + ' offline release fingerprints. Bump the cache version for changed releases.');
} else {
  assert.equal(source.match(fingerprintBlock)[0], generated,
    'Offline release fingerprints are stale. Run node scripts/verify-offline-release.mjs --write and bump the cache version.');
  console.log('PASS offline release: ' + paths.length + ' resource fingerprints');
}
