// Geometry regression tests for the shared EFT / CS bench. Run without WebGL.
import assert from 'node:assert/strict';
import { Box3, Scene, Vector3 } from 'three';
import { loadScenes, stubCanvas } from './loadScenes.mjs';

const [{ buildConductedImmunityBench }] = await loadScenes('components/labs/buildConductedImmunityBench.ts');
stubCanvas();
const scene = new Scene();
const bench = buildConductedImmunityBench(scene);
const near = (a, b, tol = 1e-6) => assert(Math.abs(a-b) < tol, a + ' vs ' + b);
const at = (v, n) => assert(v.distanceTo(n) < 1e-6, v.toArray() + ' vs ' + n.toArray());
const size = box => box.getSize(new Vector3());
const world = obj => obj.getWorldPosition(new Vector3());
let visible = [];
let count = 0;
function draw(state, dt = 0) {
  bench.update(dt, state);
  scene.updateMatrixWorld(true);
  visible = [];
  scene.traverseVisible(obj => visible.push(obj));
}
const one = name => {
  const all = visible.filter(o => o.name === name);
  assert.equal(all.length, 1, name);
  return all[0];
};
const bounds = name => new Box3().setFromObject(one(name), true);

function cable(name, startPort, endPort, startBody, endBody) {
  const mesh = one(name);
  const {path, radius} = mesh.geometry.parameters;
  // Check the bodies as well as the connector groups. A plug and lead could
  // otherwise remain together in mid-air when the enclosure moves.
  for (const [u, jack, body] of [[0,startPort,startBody], [1,endPort,endBody]]) {
    const p = mesh.localToWorld(path.getPoint(u));
    at(p, world(one(jack)));
    const face = bounds(body);
    near(face.distanceToPoint(p), 0);
    assert(['x','y','z'].some(k => Math.min(Math.abs(p[k]-face.min[k]),Math.abs(p[k]-face.max[k])) < 1e-6), body);
    const inside = mesh.localToWorld(path.getPointAt(u + (u === 0 ? 1 : -1) * 0.033 / path.getLength()));
    assert(bounds(jack).containsPoint(inside), jack + ' disconnected from its lead');
  }
  const pad = bounds('ci.support');
  for (let i=0; i<=120; i++) {
    const p = mesh.localToWorld(path.getPointAt(i/120));
    assert(pad.distanceToPoint(p) >= radius - 1e-6, name + ' intersects support');
    assert(p.y > radius, name + ' intersects GRP');
  }
  return path;
}

function inspect(state) {
  const floor = state.eutMount === 'floor';
  const eft = state.modeId === 'eft';
  const id = 'ci.eut.' + state.eutMount;
  const eut = bounds(id), pad = bounds('ci.support'), cdn = bounds('ci.cdn');
  near(size(pad).y, 0.1);
  near(pad.min.y, 0);
  near(eut.min.y, pad.max.y);
  near(cdn.min.y, 0);
  near(eut.min.x - cdn.max.x, eft ? floor ? 1 : 0.5 : 0.20);
  assert(!pad.intersectsBox(cdn));
  assert(bounds('ci.cdn.out').max.x < pad.min.x, 'CDN connector intersects support');
  cable('ci.supply', 'ci.generator.out', 'ci.cdn.in', 'ci.generator', 'ci.cdn');
  const lead = cable('ci.injection', 'ci.cdn.out', 'ci.eut.in', 'ci.cdn', id);
  near(lead.getLength(), eft ? floor ? 1 : 0.5 : 0.20);

  if (eft) {
    const bottom = bounds('eft.plate'), top = bounds('eft.lid');
    near(size(bottom).x, 1);
    near(size(bottom).z, 0.14);
    near(bottom.max.y, 0.1);
    assert(!visible.some(o => o.name.startsWith('cs.')));
    assert(bottom.min.x - bounds('eft.ae').max.x >= 0.5);
    assert(bottom.min.z - bounds('ci.generator').max.z >= 0.5);
    const wire = cable('eft.signal','eft.ae.port','eft.eut.signal','eft.ae',id);
    const feed = cable('eft.feed','eft.generator.hv','eft.clamp.hv','ci.generator','eft.lid');
    assert(feed.getPoint(1).x > bottom.max.x - 0.1, 'HV feed belongs at the EUT end');
    const r = one('eft.signal').geometry.parameters.radius;
    const mid = (bottom.min.z + bottom.max.z)/2;
    const [ae, straight, ...bends] = wire.curves;
    for (let i=1; i<wire.curves.length; i++) at(wire.curves[i-1].getPoint(1), wire.curves[i].getPoint(0));
    assert(ae.getPoint(1).x < bottom.min.x);
    near(straight.getPoint(1).x, bottom.max.x);
    for (let i=0; i<=100; i++) {
      const p = straight.getPoint(i/100);
      near(p.z, mid);
      near(p.y-r, bottom.max.y);
      near(p.y+r, top.min.y);
    }
    const exposed = bends.reduce((total, segment) => total + segment.getLength(), 0);
    assert(floor ? exposed >= 0.9 && exposed <= 1.1 : exposed >= 0.5 && exposed <= 0.6, 'EFT lead: ' + exposed);
    for (const pt of feed.getSpacedPoints(80)) {
      assert(pt.z < bottom.min.z + 1e-6, 'feed crosses the through cable');
      assert(bounds('eft.ae').distanceToPoint(pt) > 0.01);
    }
  } else {
    assert(!visible.some(o => o.name.startsWith('eft.')));
    const secondary = bounds('cs.return.cdn');
    near(secondary.min.y, 0);
    near(secondary.min.x - eut.max.x, 0.20);
    near(pad.min.x - cdn.max.x, floor ? 0.12 : 0.07);
    near(secondary.min.x - pad.max.x, floor ? 0.12 : 0.07);
    assert(!pad.intersectsBox(secondary));
    assert(bounds('cs.return.in').min.x > pad.max.x);
    cable('cs.link','cs.eut.out','cs.return.in',id,'cs.return.cdn');
    cable('cs.termination','cs.return.rf','cs.load.in','cs.return.panel','cs.load');
  }
  const arrows = visible.filter(o => o.userData.illustration && o.isLine);
  if (!state.effects) assert.equal(arrows.length, 0);
  else assert.equal(arrows.length, (state.tier==='l3' ? 2 : 1) + Number(eft && state.eftRoute==='signal'));
  count++;
}

// Repeated mode/mount changes include zero-delta frames, paused rendering,
// route changes and leaving the shared bench in either direction.
for (const tier of ['l1','l2','l3']) for (const effects of [false,true]) {
  for (const eutMount of ['tabletop','floor']) for (const playing of [false,true]) {
    for (const [modeId,eftRoute] of [['cs'],['eft','power'],['eft','signal'],['cs'],['surge'],['dips']]) {
      const state = {modeId,eftRoute,tier,eutMount,playing,effects};
      draw(state, playing ? 1/30 : 0);
      if (modeId==='eft' || modeId==='cs') inspect(state);
      else assert(!visible.some(o => /^(eft|cs)\./.test(o.name)));
    }
  }
}
bench.dispose();
assert.equal(scene.children.length, 0);
console.log('EFT and CS passed: ' + count + ' combinations, two cable types, connected ports, clamp clearance, 0.10 m support and 0.20 m CS gaps.');
