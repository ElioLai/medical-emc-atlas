import * as THREE from 'three';
import type { LabAssets } from './assets';
import { finishClamp } from './instrumentAtlas';
import { createRoute, forward, returning } from './pulseTrail';
import { tagComponent } from './sceneTypes';
import { atlas } from './surfaceAtlas';

type Point = [number, number, number];
type Direction = '+x' | '-x' | '+z' | '-z';
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function box(parent: THREE.Group, name: string, size: Point, at: Point, color: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({color, roughness: 0.42, metalness: 0.26}));
  mesh.name = name;
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// The cable axis begins inside the strain relief. The wider flange sits on the
// actual panel face and the narrow sleeve follows the cable's outgoing tangent.
function jack(parent: THREE.Group, name: string, point: THREE.Vector3, direction: Direction, ring = 0x455c70) {
  const plug = new THREE.Group();
  plug.name = name;
  plug.position.copy(point);
  plug.rotation.y = { '+x': Math.PI / 2, '-x': -Math.PI / 2, '+z': 0, '-z': Math.PI }[direction];
  for (const [radius, length, z, color] of [
    [0.026, 0.008, 0.004, 0x182838],
    [0.021, 0.018, 0.015, 0xc3d2d9],
    [0.022, 0.007, 0.026, ring],
    [0.016, 0.019, 0.038, 0x243a4c],
  ]) {
    const part = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 18),
      new THREE.MeshStandardMaterial({ color, metalness: 0.52, roughness: 0.34 }));
    part.rotation.x = Math.PI / 2;
    part.position.z = z;
    plug.add(part);
  }
  parent.add(plug);
}

function wire(assets: LabAssets, parent: THREE.Group, name: string, path: THREE.Curve<THREE.Vector3>, segments: number, coax = false) {
  const tube = assets.cable(path, segments, 0.01, coax ? 'coax' : 'signal');
  tube.name = name;
  tube.castShadow = true;
  parent.add(tube);
  return tube;
}

const clampRight = 0.29;
const clampZ = 0.70;
const cableY = 0.11;
export const csLoadCenter = v(1.415, 0.06, 0.47);
export const csGap = 0.20;

// GB/T 17626.4—2018, 6.4.1 and 7.3.1. The insulated signal cable runs
// straight between separate plates. The generator energizes the near end of
// the clamp by a second, independent coaxial lead. No galvanic splice.
export function buildEftClamp(assets: LabAssets) {
  const clamp = new THREE.Group();
  clamp.name = 'eft.clamp';
  const x = clampRight - 0.5;
  const base = box(clamp, 'eft.base', [1.04, 0.012, 0.22], [x, 0.006, clampZ], 0x8b9ba9);
  assets.wiring.pad(base);
  for (const dx of [-0.43, 0, 0.43]) {
    box(clamp, 'eft.standoff', [0.075, 0.072, 0.11], [x + dx, 0.048, clampZ], 0xe2ddcd);
    box(clamp, 'eft.hinge', [0.039, 0.038, 0.012], [x + dx, 0.11, clampZ - 0.062], 0x5d6e78);
  }
  box(clamp, 'eft.plate', [1, 0.016, 0.14], [x, 0.092, clampZ], 0xbc7b3e);
  const lid = box(clamp, 'eft.lid', [1, 0.030, 0.14], [x, 0.135, clampZ], 0xb56d2b);
  finishClamp(lid);

  // The other end of the cable terminates at a link partner on its own pad.
  const partner = box(clamp, 'eft.ae', [0.32, 0.174, 0.22], [-1.42, 0.187, clampZ], 0x58728b);
  const { tile, coat, cover, round, badge, label, disc, rect } = atlas(384, 256);
  const face = tile([0, 0, 196, 112], () => {
    cover(196, 112);
    round(9, 10, 178, 91, 6, '#183953');
    badge('AE', 20, 21, 81, 41, '#13668a');
    label('LINK', 119, 45, 14);
    disc(171, 40, 5, '#49dbaf');
    for (let i = 0; i < 6; i++) rect(20 + i * 27, 73, 21, 15, '#101d2a', '#476579');
  });
  const side = tile([198, 0, 180, 112], () => {
    cover(180, 112);
    for (let i = 0; i < 8; i++) rect(21, 16 + i * 7, 70, 3, '#384e63');
  });
  const top = tile([0, 114, 196, 140], () => {
    cover(196, 140);
    badge('AE', 41, 37, 114, 62, '#1b506e');
  });
  coat(partner, [side, side, top, side, face, side], 0.2, 0.52);
  clamp.add(assets.support([0.38, 0.1, 0.29], [-1.42, 0.05, clampZ]));
  const aePort = v(-1.26, 0.164, clampZ);
  jack(clamp, 'eft.ae.port', aePort, '+x', 0x0b81a8);

  const source = v(-0.969, 0.117, 0.060);
  const feed = v(clampRight - 0.047, 0.135, clampZ - 0.07);
  jack(clamp, 'eft.generator.hv', source, '+z', 0xe19218);
  jack(clamp, 'eft.clamp.hv', feed, '-z', 0xe19218);
  const coaxPath = new THREE.CatmullRomCurve3([
    source, v(source.x, source.y, 0.131), v(-0.877, 0.08, 0.298),
    v(-0.48, 0.04, 0.357), v(-0.086, 0.04, 0.367), v(0.157, 0.075, 0.413),
    v(feed.x, feed.y, 0.559), feed,
  ]);
  wire(assets, clamp, 'eft.feed', coaxPath, 68, true);
  tagComponent(clamp, 'ci-clamp');
  const pulse = createRoute(clamp, coaxPath.getSpacedPoints(52), forward);
  return { group: clamp, pulse, aePort };
}

// Prebuild the four arrangements so the instruments, plugs, tubes and arrows
// switch together, even when the animation is paused or the frame delta is zero.
export function buildImmunityCables(assets: LabAssets, eft: boolean, floor: boolean, aePort: THREE.Vector3) {
  const group = new THREE.Group();
  const eutX = eft && floor ? 0.965 : 0.45;
  const eutZ = eft && floor ? -0.405 : 0;
  const halfWidth = floor ? 0.26 : 0.21;
  const left = eutX - halfWidth;
  const span = eft ? (floor ? 1 : 0.5) : csGap;
  // CS L is measured from the projected EUT case to the CDN case, not
  // between centres or from the edge of the 100 mm insulating support.
  const cdnX = left - span - 0.14;
  const returnX = eutX + halfWidth + csGap + 0.14;
  const cdnZ = eft && !floor ? -0.06 : eutZ;
  const generatorZ = eft ? -0.15 : 0;
  const network = new THREE.Group();
  const source = v(-0.88, 0.13, generatorZ);
  const input = v(cdnX - 0.14, 0.13, cdnZ);
  const output = v(cdnX + 0.14, 0.13, cdnZ);
  const device = v(left, 0.13, cdnZ);
  jack(network, 'ci.generator.out', source, '+x');
  jack(network, 'ci.cdn.in', input, '-x');
  jack(network, 'ci.cdn.out', output, '+x');
  jack(network, 'ci.eut.in', device, '-x');
  const supply = new THREE.CubicBezierCurve3(source, source.clone().add(v(0.16, 0, 0)),
    input.clone().add(v(-0.16, 0, 0)), input);
  wire(assets, network, 'ci.supply', supply, 30, !eft);
  wire(assets, network, 'ci.injection', new THREE.LineCurve3(output, device), 12);
  const injection = createRoute(group, [...supply.getSpacedPoints(24), output, device], forward);

  let signal: ReturnType<typeof createRoute> | undefined;
  let returnPath: ReturnType<typeof createRoute> | undefined;
  if (eft) {
    const path = new THREE.CurvePath<THREE.Vector3>();
    const start = v(-0.87, cableY, clampZ);
    const exit = v(clampRight, cableY, clampZ);
    const end = floor ? v(0.765, 0.158, eutZ + 0.21) : v(0.335, 0.132, eutZ + 0.13);
    path.add(new THREE.CubicBezierCurve3(aePort, v(-1.12, aePort.y, clampZ), v(-1.04, cableY, clampZ), start));
    path.add(new THREE.LineCurve3(start, exit));
    if (floor) {
      path.add(new THREE.CubicBezierCurve3(exit, v(0.47, cableY, clampZ), v(end.x, 0.115, 0.285), end));
    } else {
      const elbow = v(end.x, cableY, 0.655);
      path.add(new THREE.CubicBezierCurve3(exit, v(0.315, cableY, clampZ), v(end.x, cableY, 0.68), elbow));
      path.add(new THREE.LineCurve3(elbow, end));
    }
    const through = new THREE.Group();
    jack(through, 'eft.eut.signal', end, '+z', 0x0b81a8);
    wire(assets, through, 'eft.signal', path, 154);
    tagComponent(through, 'ci-clamp');
    group.add(through);
    // Only the induced disturbance travels towards the EUT. The other cable
    // end stays connected to the AE and never becomes a generator output.
    signal = createRoute(group, path.getSpacedPoints(148).filter(p => p.x >= -0.23), forward);
  } else {
    // GB/T 17626.6—2017 Fig. 10, note b. In this two-port example, the
    // single 50 ohm termination connects to the RF port of the second CDN.
    const out = v(eutX + halfWidth, 0.13, eutZ);
    const other = v(returnX - 0.14, 0.13, 0);
    const rf = v(returnX + 0.06, 0.1, 0.1395);
    const load = csLoadCenter.clone().add(v(-0.09, 0.02, 0));
    jack(network, 'cs.eut.out', out, '+x', 0x047768);
    jack(network, 'cs.return.in', other, '-x');
    jack(network, 'cs.return.rf', rf, '+z', 0x047768);
    jack(network, 'cs.load.in', load, '-x', 0x047768);
    wire(assets, network, 'cs.link', new THREE.LineCurve3(out, other), 12);
    const termination = new THREE.CubicBezierCurve3(
      rf, rf.clone().add(v(0, 0, 0.245)), load.clone().add(v(-0.157, 0, 0)), load
    );
    wire(assets, network, 'cs.termination', termination, 34, true);
    returnPath = createRoute(group, [
      out, other, ...termination.getSpacedPoints(32), csLoadCenter.clone(),
      v(csLoadCenter.x, 0.012, csLoadCenter.z), v(1.36, 0.012, 0.68),
      v(-1.15, 0.012, 0.68), v(-1.15, 0.012, 0.2),
    ], returning);
  }
  tagComponent(network, 'ci-cdn');
  group.add(network);
  return { group, injection, signal, returnPath, cdnX, cdnZ, returnX, generatorZ, eutX, eutZ };
}
