import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const content = read('web/src/i18n/content.en.json');
const sources = new Set();
const issues = [];

// Names have a dedicated nameEn field. Preserve search aliases and source filenames.
function collect(value, path) {
  if (typeof value === 'string') {
    if (/\p{Script=Han}/u.test(value)) sources.add(value);
  } else if (value && typeof value === 'object') {
    if (value.nameZh && !value.nameEn?.trim()) issues.push('Missing nameEn at ' + path);
    for (const [key, child] of Object.entries(value)) {
      if (!['nameZh', 'synonyms', 'driveRef'].includes(key)) collect(child, path + '.' + key);
    }
  }
}
for (const dir of ['data', 'data/labs']) {
  for (const file of readdirSync(join(root, dir)).filter(f => f.endsWith('.json'))) {
    collect(read(join(dir, file)), file);
  }
}

// Allow word order changes, but keep each number, including repeated values.
const numbers = text => (text.match(/\d+(?:\.\d+)*/g) ?? []).sort().join('|');
for (const source of sources) {
  const en = content[source];
  if (!en?.trim() || /\p{Script=Han}/u.test(en)) issues.push('Missing English: ' + source);
  else if (numbers(source) !== numbers(en)) issues.push('Check numbers: ' + source);
}
for (const key of Object.keys(content)) {
  if (!sources.has(key)) issues.push('Stale translation: ' + key);
}
if (issues.length) {
  console.error(issues.join('\n'));
  process.exitCode = 1;
} else {
  console.log('English content coverage and numeric tokens passed for ' + sources.size + ' strings.');
}
