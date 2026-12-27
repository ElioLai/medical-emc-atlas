// Run after both production builds. Uses only Node's built-in modules.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const web = join(import.meta.dirname, '../web');
const read = file => readFileSync(join(web, 'dist', file));
const html = read('index.html').toString();
const manifest = JSON.parse(read('manifest.json'));
const base = process.env.BASE_PATH || '/';
assert.equal(manifest.id, base);
assert.equal(manifest.start_url, base);
assert.equal(manifest.scope, base);
assert.equal(manifest.display, 'standalone');
assert.ok(html.includes(`rel="manifest" href="${base}manifest.json"`));
assert.ok(html.includes(`rel="apple-touch-icon" href="${base}apple-touch-icon.png"`));

const worker = read('sw.js').toString();
const entries = JSON.parse(worker.match(/^const ASSETS = (.+);$/m)?.[1] ?? '[]');
const files = new Map(entries);
assert.equal(files.size, entries.length);
for (const [name, integrity] of files) {
  const bytes = read(name === './' ? 'index.html' : name);
  assert.equal(integrity, 'sha256-' + createHash('sha256').update(bytes).digest('base64'), name);
}
const chunks = readdirSync(join(web, 'dist/assets'), { recursive: true })
  .filter(name => /\.(css|js)$/.test(name)).map(name => 'assets/' + name.replaceAll('\\', '/'));
assert.ok(chunks.length > 0);
for (const file of ['./', 'manifest.json', ...chunks]) {
  assert.ok(files.has(file), 'Not precached: ' + file);
}
function verifyIcon(name, size) {
  assert.ok(files.has(name), 'Icon not precached: ' + name);
  const png = read(name);
  assert.equal(png.readUInt32BE(0), 0x89504e47);
  assert.equal(png.readUInt32BE(16), size);
  assert.equal(png.readUInt32BE(20), size);
}
for (const size of [192, 512]) {
  const icon = manifest.icons.find(item => item.sizes === `${size}x${size}` && !item.purpose);
  assert.ok(icon, 'Missing install icon: ' + size);
  verifyIcon(icon.src, size);
}
verifyIcon(manifest.icons.find(item => item.purpose === 'maskable').src, 512);
verifyIcon('apple-touch-icon.png', 180);

const portable = join(web, 'dist-single');
assert.deepEqual(readdirSync(portable), ['index.html']);
const offline = readFileSync(join(portable, 'index.html'), 'utf8');
assert.doesNotMatch(offline, /serviceWorker|rel="manifest"|<script\b[^>]*\bsrc=|<link\b[^>]*href="(?!data:)/,
  'The portable build must not depend on a service worker or external resources');
assert.match(offline, /data:image\/png;base64,/);
console.log(`PWA scope ${base}: ${files.size} precached files, install icons and standalone HTML passed.`);
