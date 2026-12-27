// Check the bilingual teaching layer against the same components as the 3D labs.
// This tests coverage and wiring between views, not standards compliance.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { modes, tests, partList, sections, startTime } from '../src/components/study/model.ts';
import { conducted } from '../src/components/study/conducted.ts';
import { radiated } from '../src/components/study/radiated.ts';
import { emissions } from '../src/components/study/emissions.ts';
import { lanCases } from '../src/components/study/lanCases.ts';
import { lanBench } from '../src/data/ceLan.ts';
import { topics } from '../src/components/study/topics.ts';
import { insights } from '../src/components/study/insights.ts';
import { papers } from '../src/components/study/papers.ts';
import { principles } from '../src/components/study/principles.ts';
import { order, lesson } from '../src/components/eft/lesson.ts';
import { caseStudy, examplePort, papers as eftPapers, symptoms } from '../src/components/eft/troubleshoot.ts';

const data = name => JSON.parse(readFileSync(new URL('../../data/' + name + '.json', import.meta.url), 'utf8'));
const items = data('test-items').items;
const labs = new Map(items.map(item => [item.labSceneId, data('labs/' + item.labSceneId)]));
const cases = { ...conducted, ...radiated, ...emissions };
const allTests = new Set(items.map(item => item.id));
const allModes = [...labs.values()].flatMap(lab => lab.modes.flatMap(m => sections(m.id)));
assert.deepEqual(new Set([...Object.keys(cases), 'eft']), allTests);
assert.deepEqual(new Set([...modes, 'eft']), new Set(allModes));
assert.deepEqual(new Set(Object.values(tests)), new Set(Object.keys(cases)));

function text(value, english) {
  assert(typeof value === 'string' && value.trim().length > 0);
  if (english) assert(!/[\u4e00-\u9fff]/u.test(value), value);
}
function pairFields(object, names) {
  for (const key of names) {
    const pair = object[key];
    assert.equal(pair.length, 2, key);
    text(pair[0], false);
    text(pair[1], true);
  }
}
function checkComponents(id, parts, mode = id) {
  const lab = mode === 'ce-lan' ? lanBench : labs.get(items.find(item => item.id === id).labSceneId);
  const allowed = new Set(lab.components.map(c => c.id));
  assert.equal(new Set(parts).size, parts.length);
  for (const part of parts) assert(allowed.has(part), id + ' / ' + part);
}

const models = new Set(['charge', 'detector']); // Supplementary ESD and CE plots
let partCount = order.length;
for (const mode of modes) {
  const table = partList(mode, 'tabletop');
  const floor = partList(mode, 'floor');
  checkComponents(tests[mode], table, mode);
  assert.deepEqual(new Set(table), new Set(Object.keys(insights[mode])));
  partCount += table.length;
  for (const part of table) {
    const insight = insights[mode][part];
    pairFields(insight, ['ask', 'look', 'why', 'boundary', 'story']);
    assert(principles[insight.concept]);
    models.add(insight.concept);
    assert(Number.isFinite(startTime(mode, part, 'tabletop')));
  }
  pairFields(topics[mode], ['title', 'question', 'everyday', 'watch', 'distinction', 'rule', 'limit']);
  pairFields(papers[mode], ['short', 'label', 'title', 'finding', 'limits']);
  assert.equal(new URL(papers[mode].url).protocol, 'https:');
  for (const issue of mode === 'ce-lan' ? lanCases : cases[tests[mode]]) {
    assert(floor.includes(issue.pin) && table.includes(issue.pin), mode + ' / ' + issue.pin);
  }
}
assert.deepEqual(models, new Set(Object.keys(principles)));
for (const model of Object.values(principles)) {
  pairFields(model, ['title', 'a', 'b', 'meaning', 'first', 'second', 'caveat']);
}

let branches = 0;
for (const issues of [...Object.values(cases), lanCases]) {
  assert.equal(issues.length, 4);
  for (const issue of issues) {
    pairFields(issue, ['name', 'question', 'evidence']);
    assert.equal(issue.clues.length, 2);
    for (const clue of issue.clues) {
      pairFields(clue, ['clue', 'cause', 'change', 'check']);
      branches++;
    }
  }
}

checkComponents('eft', order);
assert.equal(symptoms.length, 4);
for (const english of [false, true]) {
  const t = (zh, en) => english ? en : zh;
  for (const part of order) {
    const content = lesson(t, part);
    for (const key of ['name', 'intro', 'story', 'physics', 'formula', 'basis', 'cite', 'inference']) {
      text(content[key], english);
    }
  }
  for (const id of symptoms) {
    assert(order.includes(examplePort(id)));
    const example = caseStudy(t, id);
    assert.equal(example.clues.length, 2);
    text(example.question, english);
    text(example.observe, english);
    assert(example.papers.length > 0);
    for (const ref of example.papers) assert.equal(new URL(eftPapers[ref][1]).protocol, 'https:');
    for (const clue of example.clues) {
      for (const key of ['name', 'mechanism', 'change', 'verify']) text(clue[key], english);
      if (!english) branches++;
    }
  }
}
console.log({ tests: allTests.size, modes: allModes.length, componentLessons: partCount, branches });
