// Exercise published lookup values, lesson routes and actual 3D assemblies.
// This checks the teaching implementation, not a certification result.
import assert from 'node:assert/strict';
import { loadScenes, stubCanvas } from './loadScenes.mjs';
import { Box3, Scene } from 'three';
import { lanLimits, lanEnglish, lanBench, lanSources } from '../src/data/ceLan.ts';
import { tests, partList, startTime, sections } from '../src/components/study/model.ts';

assert.deepEqual(sections('ce'), ['ce', 'ce-lan']);
assert.equal(tests['ce-lan'], 'ce');
assert.equal(lanBench.id, 'ce-power-bench');
assert.equal(lanBench.modes[0].id, 'ce-lan');
assert.deepEqual(lanBench.relatedTestIds, ['ce']);
assert(lanBench.components.every(c => c.reviewStatus === 'draft'));
for (const url of Object.values(lanSources)) assert.equal(new URL(url).protocol, 'https:');
for (const [cn,en] of Object.entries(lanEnglish)) {
  assert(en.trim() && !/\p{Script=Han}/u.test(en), cn);
  const numbers = s => (s.match(/\d+(?:\.\d+)*/g) ?? []).sort();
  assert.deepEqual(numbers(cn), numbers(en), cn);
}

const eps = (a,b,tolerance=1e-6) => assert(Math.abs(a-b) < tolerance, a + ' vs ' + b);
for (const [cls,low,mid,high] of [
  ['A',[97,84,53,40],[92,79,48,35],[87,74,43,30]],
  ['B',[84,74,40,30],[79,69,35,25],[74,64,30,20]],
]) {
  for (const [frequency,expected] of [[0.15,low],[Math.sqrt(0.15*0.5),mid],[0.5,high],[1,high],[30,high]]) {
    const result = lanLimits(cls,frequency);
    ['vQP','vAV','iQP','iAV'].forEach((k,i)=>eps(result[k],expected[i]));
  }
  let previous = low;
  for (let khz=150; khz<=30000; khz++) {
    const values = Object.values(lanLimits(cls,khz/1000));
    values.forEach((n,i)=>assert(n <= previous[i] && n >= high[i]));
    previous = values;
  }
  for (const f of [0.14999,30.0001,NaN,-1,0,Infinity]) assert.equal(lanLimits(cls,f),null);
}

const [{ buildCeLan }, { isShown }, { isHandMode }, { searchTestItems, prefersLan }, { issuesFor }] =
  await loadScenes('components/labs/buildCeLan.ts', 'components/labs/callouts.ts',
    'components/hand/rules.ts', 'data/registry.ts', 'components/study/cases.ts');
assert.equal(isHandMode('ce-lan'),false);
assert.equal(searchTestItems('').length,13);
for (const query of ['网口','信号口','以太网','有线网络端口','ISN','AAN','RJ-45','PoE','LAN','Ethernet',
  'GB 4824-2025','CISPR 11:2024','CISPR 32','表7','150 Ω','6.3.1.3','CE 网口','network port',
  '有线网络端口传导发射','网口传导骚扰','以太网口','信号口传导发射','CE网口','CISPR32','ＧＢ４８２４－２０２５']) {
  assert(prefersLan(query), query);
  assert(searchTestItems(query).some(t=>t.id==='ce'),query);
}
for (const q of ['LAN','ISN']) assert.deepEqual(searchTestItems(q).map(t=>t.id), ['ce']);
assert(!prefersLan('电网'));
for (const q of ['LISN','电源端子','电源口','AMN','CE']) {
  assert(!prefersLan(q), q);
  assert(searchTestItems(q).some(t=>t.id==='ce'),q);
}
assert(issuesFor('ce-lan').every(item=>item.pin.startsWith('lan-')));
assert(issuesFor('ce').every(item=>item.pin.startsWith('ce-')));

stubCanvas();
const scene = new Scene();
const controller = buildCeLan(scene);
const named = name => {
  const matches = [];
  scene.traverseVisible(o=>{ if (o.name===name) matches.push(o); });
  assert.equal(matches.length,1,name);
  return matches[0];
};
const bounds = name=>new Box3().setFromObject(named(name),true);
let runs = 0;
for (const eutMount of ['tabletop','floor']) {
  const onFloor = eutMount==='floor';
  const ids = partList('ce-lan',eutMount);
  for (const tier of ['l1','l2','l3']) for (const effects of [true,false]) {
    const state = {modeId:'ce-lan',playing:false,tier,effects,eutMount};
    controller.update(0,state);
    scene.updateMatrixWorld(true);
    const eut = bounds(onFloor ? 'floor EUT' : 'tabletop EUT');
    const aan = bounds('AAN');
    const ae = bounds('AE');
    eps(aan.min.x-eut.max.x,0.8);
    assert(ae.min.x-aan.max.x >= 0.8);
    eps(eut.min.y, onFloor ? 0.1 : 0.4);
    eps(ae.min.y,eut.min.y);
    const tags = new Set(), rulers = [], parts = [];
    scene.traverseVisible(o=>{
      if (o.userData.callout) rulers.push(o);
      if (o.userData.componentId) tags.add(o.userData.componentId);
      if (o.isMesh && !o.userData.illustration) parts.push(o);
      if (!effects) assert(!o.userData.illustration);
    });
    assert.equal(rulers.length,tier==='l2'?3:0);
    assert.deepEqual(tags,new Set(ids));
    for (const cable of ['EUT to AAN','AE to AAN','RF sample']) {
      const mesh=named(cable);
      const path=mesh.geometry.parameters.path;
      for (const end of [0,1]) {
        const pos=mesh.localToWorld(path.getPoint(end));
        assert(parts.some(p=>p!==mesh && isShown(p) && new Box3().setFromObject(p,true).containsPoint(pos)),
          cable+' did not reach a connector');
      }
      assert(bounds(cable).min.y>0);
    }
    for (const part of ids) {
      controller.setHighlight(part);
      controller.seek(startTime('ce-lan',part,eutMount));
      const sample=controller.update(0,state);
      assert.equal(sample.diagramPhase,part==='lan-ae'?'link':part==='lan-rx'?'sample':'noise');
      assert.deepEqual(controller.update(4,state),sample);
    }
    runs++;
  }
}
controller.dispose();
assert.equal(scene.children.length,0);
console.log('CE LAN passed: classes A/B, log interpolation, 59,702 frequency checks, bilingual search and '+runs+' 3D layouts.');
