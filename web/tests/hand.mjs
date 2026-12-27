// Verify illustration continuity and visibility, not compliance or physical dimensions.
// Use Vite's TypeScript loader and run the actual meshes without starting an HTTP listener.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { Scene, Box3 } from 'three';

const loader = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const [{ assembly }, { model, isHandMode }] = await Promise.all([
  loader.ssrLoadModule('/src/components/hand/parts.ts'),
  loader.ssrLoadModule('/src/components/hand/rules.ts'),
]).finally(() => loader.close());
assert.equal(isHandMode('esd'), false);
for (const mode of ['cs', 'eft', 'ce']) assert.equal(isHandMode(mode), true);

// Only canvas drawing is stubbed. Mesh constructors, curves and transforms run as usual.
const ctx = new Proxy({}, { get: (_, key) => (key === 'measureText' ? () => ({ width: 20 }) : () => ctx) });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
let count = 0,
  tests = 0,
  maxMeshes = 0,
  maxTriangles = 0,
  errors = [];
for (const std of ['yy', 'iec'])
  for (const mode of ['eft', 'cs', 'ce'])
    for (const role of ['patient', 'both', 'grip'])
      for (const contact of ['foil', 'direct', 'insulated']) {
        const scene = new Scene();
        const pat = role !== 'grip',
          grip = role !== 'patient',
          wired = pat && !(mode === 'ce' && std === 'yy'),
          foil = wired && contact !== 'direct';
        const s = model({ std, mode, role, contact, english: false });
        const { group, tags, focus } = assembly(scene, s);
        scene.updateMatrixWorld(true);
        const byName = (n) => group.children.filter((o) => o.name === n);
        const bounds = (n) => byName(n).reduce((b, o) => b.expandByObject(o, true), new Box3());
        const check = (value, reason) => {
          tests++;
          if (!value) errors.push([std, mode, role, contact, reason]);
        };
        const contactTest = (n, m, epsilon = 0.0002) =>
          check(bounds(n).expandByScalar(epsilon).intersectsBox(bounds(m)), 'gap ' + n + ' to ' + m);
        const exist = (n, y) => check(!!byName(n).length === y, n + ' expected ' + y);
        const hasClamp = mode === 'cs' && pat;
        for (const k of ['patient-jack', 'patient-plug', 'patient-lead', 'sensor']) exist(k, pat);
        for (const k of ['injection-clamp', 'clamp-coax', 'clamp-port', 'rf-source']) exist(k, hasClamp);
        for (const k of ['control-socket', 'control-plug', 'control-lead', 'grip', 'g-foil']) exist(k, grip);
        for (const [k, present] of [
          ['p', wired],
          ['g', grip],
        ]) {
          for (const n of ['rc', 'contact', 'M-lead', 'M-port', 'ground-jack', 'braid', 'ground-pad', 'stud'])
            exist(k + '-' + n, present);
          if (present) {
            const endpoint = k === 'g' ? 'g-foil' : foil ? 'p-foil' : 'p-electrode';
            contactTest(endpoint, k + '-contact');
            for (const [a, b] of [
              ['contact', 'M-lead'],
              ['M-lead', 'M-port'],
              ['M-port', 'rc'],
              ['rc', 'ground-jack'],
              ['ground-jack', 'braid'],
              ['braid', 'ground-pad'],
            ])
              contactTest(k + '-' + a, k + '-' + b);
            check(Math.abs(bounds(k + '-ground-pad').min.y) < 0.0001, 'lifted pad');
            const wire = byName(k + '-M-lead')[0].geometry.parameters;
            const a = wire.path.getPoint(0),
              b = wire.path.getPoint(1);
            check(
              bounds(k + '-contact')
                .expandByScalar(0.0002)
                .containsPoint(a),
              'wire not in contact'
            );
            check(bounds(k + '-M-port').containsPoint(b), 'wire not in terminal');
            if (k === 'g') {
              const clear = wire.path.getSpacedPoints(240).filter((v) => v.x >= 0.292 && v.x <= 0.492);
              const y = (lo, hi, minY) =>
                clear.filter((v) => v.x >= lo && v.x <= hi).every((v) => v.y - wire.radius >= minY);
              check(
                y(0.3, 0.43, 0.386) && y(0.43, 0.459, 0.38) && y(0.459, 0.482, 0.354),
                'M wire cuts through grip'
              );
            }
          }
        }
        exist('p-electrode', wired && contact !== 'foil');
        exist('p-foil', foil);
        exist('insulator', wired && contact === 'insulated');
        if (wired && contact === 'insulated') {
          contactTest('p-electrode', 'insulator', 0.0002);
          contactTest('insulator', 'p-foil');
          check(bounds('p-electrode').max.y < bounds('p-foil').min.y, 'foil touches electrode');
          check(bounds('p-electrode').max.y < bounds('p-contact').min.y, 'contact shorts electrode');
        }
        if (pat) {
          contactTest('patient-jack', 'patient-plug');
          contactTest('patient-plug', 'patient-lead');
          contactTest('patient-lead', 'sensor');
        }
        if (grip) {
          contactTest('control-socket', 'control-plug');
          contactTest('control-plug', 'control-lead');
          contactTest('control-lead', 'grip');
        }
        if (hasClamp) {
          const cable = byName('patient-lead')[0].geometry.parameters;
          const ring = byName('injection-clamp')[0],
            r = ring.position;
          const sample = cable.path.getSpacedPoints(220).filter((p) => p.x >= r.x && p.x <= r.x + 0.196);
          check(
            sample.length > 10 && sample.every((p) => Math.hypot(p.y - r.y, p.z - r.z) + cable.radius < 0.051),
            'cable through clamp'
          );
          const coax = byName('clamp-coax')[0].geometry.parameters.path;
          check(
            bounds('clamp-port').containsPoint(coax.getPoint(0)) &&
              bounds('rf-source').containsPoint(coax.getPoint(1)),
            'injection cable ends'
          );
          if (grip) {
            const gripLine = byName('control-lead')[0].geometry.parameters.path.getSpacedPoints(95);
            check(
              coax.getSpacedPoints(110).every((p) => gripLine.every((v) => p.distanceTo(v) > 0.035)),
              'control wire touches RF cable'
            );
          }
        }
        check(s.branches === Number(wired) + Number(grip), 'wrong RC count');
        if (wired && grip)
          check(
            !bounds('p-rc').intersectsBox(bounds('g-rc')) && !bounds('p-braid').intersectsBox(bounds('g-braid')),
            'shared hardware'
          );
        for (const row of s.rows)
          row.points.forEach((p, i) => check(focus[row.key + i]?.length === 3, 'missing focus'));
        check(new Set(tags.map((o) => o.id)).size === tags.length, 'duplicate labels');
        maxMeshes = Math.max(group.children.length, maxMeshes);
        maxTriangles = Math.max(
          maxTriangles,
          group.children.reduce(
            (n, o) => n + (o.geometry.index?.count || o.geometry.attributes.position.count) / 3,
            0
          )
        );
        count++;
      }
assert.equal(count, 54);
assert.deepEqual(errors, []);
console.log({ count, tests, maxMeshes, maxTriangles });
