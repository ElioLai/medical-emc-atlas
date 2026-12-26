#!/usr/bin/env node
/**
 * Data integrity & anti-OCR-corruption validator for medical-emc-atlas.
 * Run before every build: node scripts/validate_data.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');

const readJson = (relPath) => JSON.parse(fs.readFileSync(path.join(dataDir, relPath), 'utf8'));

const standardsDoc = readJson('standards.json');
const relationsDoc = readJson('relations.json');
const testItemsDoc = readJson('test-items.json');
const labFiles = fs.readdirSync(path.join(dataDir, 'labs')).filter((f) => f.endsWith('.json'));
const labs = labFiles.map((f) => readJson(path.join('labs', f)));

const errors = [];
const warnings = [];

const standardIds = new Set(standardsDoc.standards.map((s) => s.id));
const labIds = new Set(labs.map((l) => l.id));
const testItemIds = new Set(testItemsDoc.items.map((t) => t.id));

// 1. Validate relations reference valid standard IDs
for (const rel of relationsDoc.relations) {
  if (!standardIds.has(rel.from)) errors.push(`Relation 'from' unknown standard: ${rel.from}`);
  if (!standardIds.has(rel.to)) errors.push(`Relation 'to' unknown standard: ${rel.to}`);
}

// 2. Validate test items schema, traceability, and anti-OCR artifacts
const ocrCorruptPattern = /士\s*\d|ZH:|彭石冠|潞户爪/;
let verifiedCount = 0;
let draftCount = 0;

for (const item of testItemsDoc.items) {
  if (!standardIds.has(item.baseStandardId)) {
    errors.push(`Test item ${item.id} references unknown baseStandardId: ${item.baseStandardId}`);
  }
  if (item.labSceneId && !labIds.has(item.labSceneId)) {
    errors.push(`Test item ${item.id} references unknown labSceneId: ${item.labSceneId}`);
  }
  for (const track of ['yy9706', 'iecEd41']) {
    const entry = item[track];
    if (!entry || !entry.clause || !entry.sourceRef) {
      errors.push(`Test item ${item.id}.${track} is missing clause or sourceRef`);
    }
    if (!['verified', 'draft'].includes(entry?.reviewStatus)) {
      errors.push(`Test item ${item.id}.${track} has invalid reviewStatus: ${entry?.reviewStatus}`);
    } else if (entry.reviewStatus === 'verified') {
      verifiedCount += 1;
    } else {
      draftCount += 1;
    }
  }
  const serialized = JSON.stringify(item);
  if (ocrCorruptPattern.test(serialized)) {
    errors.push(`Test item ${item.id} contains suspected OCR corruption text!`);
  }
}

// 3. Validate labs reference valid test items
for (const lab of labs) {
  for (const tid of lab.relatedTestIds || []) {
    if (!testItemIds.has(tid)) {
      errors.push(`Lab ${lab.id} references unknown testItemId: ${tid}`);
    }
  }
  if (!lab.components?.length) {
    warnings.push(`Lab ${lab.id} has no interactive components`);
  }
}

console.log(`Validated ${standardsDoc.standards.length} standards, ${testItemsDoc.items.length} test items, ${labs.length} 3D labs.`);
console.log(`Traceability summary: ${verifiedCount} verified entries, ${draftCount} draft entries.`);

if (warnings.length) {
  console.warn('Warnings:\n - ' + warnings.join('\n - '));
}
if (errors.length) {
  console.error('Validation FAILED:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log('Data validation PASSED.');
