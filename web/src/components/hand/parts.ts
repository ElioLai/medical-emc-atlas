import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createEcgScreenTexture } from '../labs/sceneTypes';
import { createPanelTexture } from '../labs/metalPanel';
import { createSupportFinish } from '../labs/fixtureSurfaces';
import type { State } from './rules';
export type Point = [number, number, number];
export const vec = (p: Point) => new T.Vector3(...p);
export type Mark = { id: string; name: string; pos: Point; tint: string; side: number; priority: number };
const sky = '#0069dc',
  sea = '#00796f',
  ink = '#30455f';
export function assembly(scene: T.Scene, s: State) {
  const a = new T.Group();
  scene.add(a);
  const tags: Mark[] = [];
  const focus: Record<string, Point> = {};
  const t = s.t;
  const material = (c: number, m = 0, r = 0.52) =>
    new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const shell = material(0xf3f7fd, 0.08, 0.31),
    edge = material(0xaabed1, 0.32, 0.36),
    inkCase = material(0x263d54, 0.1, 0.38);
  const wire = material(0x33475e, 0.07, 0.55),
    seal = material(0x617489, 0.22),
    cap = material(0x66c9c8, 0.14, 0.4);
  const metal = material(0xbdcddd, 0.51, 0.26),
    gold = material(0xdfac58, 0.47, 0.31),
    yellow = material(0xffba48, 0.1, 0.36);
  const band = material(0x107575, 0.11),
    copper = material(0xe1a269, 0.62, 0.3);
  const clampFill = material(0x254d68, 0.24, 0.5);
  const tag = (id: string, name: string, pos: Point, tint = ink, side = -1, priority = 1) => {
    focus[id] = pos;
    tags.push({ id, name, pos, tint, side, priority });
  };
  const cast = (g: T.BufferGeometry, m: T.Material, p: Point, part = '') => {
    const q = new T.Mesh(g, m);
    q.position.set(...p);
    q.castShadow = q.receiveShadow = true;
    q.name = part;
    a.add(q);
    return q;
  };
  function box(p: Point, d: Point, m: T.Material, r = 0, part = '') {
    return cast(r ? new RoundedBoxGeometry(...d, 2, r) : new T.BoxGeometry(...d), m, p, part);
  }
  function cyl(p: Point, r: number, h: number, m: T.Material, axis = 'y', part = '', r2 = r, segments = 28) {
    const q = cast(new T.CylinderGeometry(r, r2, h, segments), m, p, part);
    if (axis === 'z') q.rotation.x = Math.PI / 2;
    if (axis === 'x') q.rotation.z = -Math.PI / 2;
    return q;
  }
  function cable(points: Point[], r: number, m: T.Material, id = '') {
    const path = new T.CatmullRomCurve3(points.map(vec), false, 'centripetal');
    const geo = new T.TubeGeometry(path, Math.min(58, points.length * 6), r, 10, false);
    return cast(geo, m, [0, 0, 0], id);
  }
  const pad = createSupportFinish();
  function support(pos: Point, sz: Point) {
    const b = box(pos, sz, material(0xf5e7d4)) as T.Mesh<T.BoxGeometry, T.MeshStandardMaterial>;
    pad(b);
    return b;
  }
  function tex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d')!);
    const tx = new T.CanvasTexture(canvas);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    return tx;
  }
  function decal(p: Point, w: number, h: number, tx: T.Texture, top = false) {
    const q = cast(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true, depthWrite: false }),
      p
    );
    q.castShadow = q.receiveShadow = false;
    if (top) q.rotation.x = -Math.PI / 2;
    return q;
  }
  let seed = 117;
  const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  // The detail already models its fasteners. Share the lab's sheet surface only.
  const deckMat = material(0xffffff, 0.15, 0.48);
  deckMat.map = createPanelTexture(false);
  box([0, -0.041, 0], [4.24, 0.042, 2.12], edge, 0.015);
  box([0, -0.016, 0], [4.24, 0.032, 2.12], deckMat, 0.012);
  const shadowTexture = tex(256, 128, (c) => {
    c.fillStyle = '#324a6924';
    c.filter = 'blur(7px)';
    c.fillRect(17, 12, 222, 103);
    c.filter = 'none';
  });
  decal([0.01, -0.078, 0.037], 4.89, 2.52, shadowTexture, true);
  function ao(x: number, z: number, w: number, d: number) {
    decal([x, 0.001, z], w * 1.28, d * 1.4, shadowTexture, true);
  }
  function screw(x: number, y: number, z: number, scale = 1) {
    cyl([x, y, z], 0.019 * scale, 0.006, metal);
    box([x, y + 0.0033, z], [0.026 * scale, 0.0009, 0.003 * scale], seal);
  }
  for (const x of [-1.995, 1.995]) for (const z of [-0.943, 0.943]) screw(x, 0, z, 1.45);
  // The model is a cropped teaching detail. Dimensions here are illustration coordinates.
  const mx = -1.346,
    mz = -0.36;
  support([mx, 0.085, mz], [1.118, 0.17, 0.82]);
  ao(mx, mz, 1.118, 0.82);
  for (const x of [mx - 0.31, mx + 0.31]) box([x, 0.202, mz], [0.119, 0.064, 0.46], seal, 0.013);
  box([mx, 0.576, mz - 0.022], [0.993, 0.698, 0.525], edge, 0.062);
  box([mx, 0.575, mz + 0.111], [1.01, 0.718, 0.322], shell, 0.061);
  box([mx, 0.604, mz + 0.277], [0.905, 0.567, 0.044], inkCase, 0.03);
  decal([mx - 0.039, 0.612, mz + 0.301], 0.737, 0.46, createEcgScreenTexture());
  for (let i = 0; i < 4; i++)
    cyl([mx + 0.377, 0.76 - i * 0.076, mz + 0.305], 0.019, 0.016, i === 0 ? cap : seal, 'z');
  cyl([mx + 0.377, 0.412, mz + 0.319], 0.042, 0.05, edge, 'z');
  cyl([mx + 0.377, 0.412, mz + 0.346], 0.034, 0.006, cap, 'z');
  box([mx - 0.23, 0.265, mz + 0.272], [0.28, 0.017, 0.012], band, 0.004);
  for (let i = 0; i < 8; i++) box([mx + 0.497, 0.58, -0.551 + i * 0.045], [0.006, 0.172, 0.017], seal, 0.003);
  for (const x of [mx - 0.242, mx + 0.242]) box([x, 0.958, mz], [0.063, 0.126, 0.087], shell, 0.016);
  box([mx, 1.007, mz], [0.54, 0.068, 0.09], shell, 0.022);
  tag('eut', t('样品主机', 'Host unit'), [mx, 0.933, mz + 0.134], ink, -1, 0);
  const texture = tex(192, 144, (c) => {
    c.fillStyle = '#d3dce5';
    c.fillRect(0, 0, 192, 144);
    for (let i = 0; i < 520; i++) {
      const x = rng() * 192,
        y = rng() * 144,
        dx = rng() * 15,
        dy = rng() * 18 - 9;
      c.fillStyle = rng() > 0.5 ? '#f9fcff40' : '#74869728';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx, y + dy);
      c.lineTo(x + dx + 8 * rng(), y + dy - 5 * rng());
      c.fill();
    }
  });
  const foil = material(0xf4f9ff, 0.58, 0.29);
  foil.map = texture;
  foil.bumpMap = texture;
  foil.bumpScale = 0.25;
  // This is a visual key. The same foil and the same contacts stay in place.
  let stripe: T.CanvasTexture | undefined;
  function identify(on: boolean) {
    if (!s.grip && (!s.connected || s.direct)) return;
    if (on && !stripe)
      stripe = tex(192, 144, (c) => {
        c.drawImage(texture.image as HTMLCanvasElement, 0, 0);
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = '#b495ff';
        c.fillRect(0, 0, 192, 144);
        c.globalCompositeOperation = 'source-over';
        c.strokeStyle = '#713ee1';
        c.lineWidth = 12;
        c.beginPath();
        for (let x = -144; x < 224; x += 32) {
          c.moveTo(x, 0);
          c.lineTo(x + 144, 144);
        }
        c.stroke();
        c.strokeStyle = '#532ab9';
        c.lineWidth = 6;
        c.strokeRect(0, 0, 192, 144);
      });
    foil.map = on ? stripe! : texture;
    foil.metalness = on ? 0.16 : 0.58;
    foil.roughness = on ? 0.48 : 0.29;
    foil.emissive.setHex(on ? 0x250f51 : 0);
    if (!on) {
      stripe?.dispose();
      stripe = undefined;
    }
  }
  const strain = (x: number, y: number, z: number, part: string) => {
    cyl([x, y, z], 0.041, 0.105, seal, 'x', part, 0.025);
    for (let j = 0; j < 4; j++) cyl([x - 0.04 + j * 0.022, y, z], 0.032 + j * 0.003, 0.009, wire, 'x', part);
  };
  // Segregate the feed cable, the M lead, and the reference connection.
  const both = s.role === 'both';
  const patientZ = both ? 0.563 : 0.303;
  const gripZ = both ? -0.441 : 0.16;
  if (s.patient) {
    const z = patientZ;
    cyl([mx + 0.319, 0.272, -0.075], 0.046, 0.041, metal, 'z', 'patient-jack');
    cyl([mx + 0.319, 0.272, -0.031], 0.034, 0.086, wire, 'z', 'patient-plug');
    const y = 0.205;
    cable(
      [
        [mx + 0.319, 0.272, 0.002],
        [-1.008, 0.247, z * 0.57],
        [-0.931, y, z - 0.014],
        [-0.87, y, z],
        [-0.753, y, z],
        [-0.535, y, z],
        [-0.398, y, z],
        [-0.261, y, z],
      ],
      0.021,
      wire,
      'patient-lead'
    );
    strain(-0.24, y, z, 'patient-lead');
    support([0.059, 0.076, z], [0.642, 0.152, 0.46]);
    ao(0.059, z, 0.64, 0.46);
    box([0.066, 0.204, z], [0.517, 0.103, 0.337], shell, 0.045, 'sensor');
    box([0.066, 0.235, z], [0.506, 0.043, 0.326], cap, 0.019, 'sensor');
    box([0.066, 0.258, z], [0.464, 0.018, 0.29], shell, 0.008, 'sensor');
    const bare = s.connected && s.contact !== 'foil';
    if (bare) cyl([0.067, 0.275, z], 0.127, 0.022, gold, 'y', 'p-electrode');
    if (s.insulated) box([0.067, 0.3, z], [0.419, 0.028, 0.307], yellow, 0.007, 'insulator');
    const fHeight = s.insulated ? 0.321 : 0.274;
    if (!s.isolated && !s.direct) {
      box([0.067, fHeight, z], [0.399, 0.014, 0.286], foil, 0.005, 'p-foil');
      for (let j = 0; j < 4; j++) box([-0.072 + j * 0.09, fHeight + 0.0071, z], [0.0009, 0.0006, 0.259], metal);
    }
    const end: Point = [s.direct ? 0.14 : 0.192, s.direct ? 0.286 : fHeight + 0.007, z];
    if (!s.isolated) terminate(false, z, end);
    else {
      tag('p0', t('患者电缆', 'Patient cable'), [-0.645, 0.21, z], ink, 1, 2);
      tag('p1', s.patientPoint, [0.068, 0.274, z], sky, both ? 1 : -1, 4);
      focus.p2 = focus.p1;
    }
    if (s.clamp) {
      const x = -0.664,
        clampY = y;
      support([x, 0.027, z], [0.34, 0.054, 0.4]);
      // Split-core injection clamp. Its aperture surrounds the uninterrupted patient cable.
      const ring = (r: number, rr: number, w: number, m: T.Material, x0: number) => {
        const path = new T.Shape();
        path.absarc(0, 0, r, 0, 2 * Math.PI, false);
        const hole = new T.Path();
        hole.absarc(0, 0, rr, 0, Math.PI * 2, true);
        path.holes.push(hole);
        const annulus = cast(
          new T.ExtrudeGeometry(path, {
            depth: w,
            bevelEnabled: true,
            bevelSize: 0.003,
            bevelThickness: 0.003,
            bevelSegments: 2,
            curveSegments: 22,
          }),
          m,
          [x0 - w / 2, clampY, z],
          'injection-clamp'
        );
        annulus.rotation.y = Math.PI / 2;
      };
      ring(0.149, 0.055, 0.196, clampFill, x);
      ring(0.151, 0.055, 0.046, yellow, x);
      ring(0.141, 0.061, 0.015, seal, x + 0.106);
      box([x, 0.205, z + 0.145], [0.187, 0.022, 0.023], yellow, 0.004, 'injection-clamp');
      box([x, 0.357, z], [0.15, 0.065, 0.112], clampFill, 0.012, 'injection-clamp');
      cyl([x, 0.41, z], 0.031, 0.055, metal, 'y', 'clamp-port');
      cyl([x, 0.444, z], 0.022, 0.038, seal, 'y', 'clamp-port');
      // Dedicated RF source and coax, kept separate from the simulated hand.
      const sx = -0.51,
        sz = -0.858;
      box([sx, 0.121, sz], [0.42, 0.238, 0.326], edge, 0.021, 'rf-source');
      ao(sx, sz, 0.42, 0.326);
      box([sx, 0.115, sz + 0.165], [0.391, 0.18, 0.018], clampFill, 0.009, 'rf-source');
      const rf = tex(240, 100, (c) => {
        c.fillStyle = '#f7fcff';
        c.font = 'bold 53px Arial';
        c.fillText('RF', 14, 65);
      });
      decal([sx + 0.062, 0.117, sz + 0.176], 0.185, 0.076, rf);
      const face = tex(200, 90, (c) => {
        c.fillStyle = '#324862';
        c.font = 'bold 60px Arial';
        c.textAlign = 'center';
        c.fillText('RF', 100, 65);
      });
      decal([sx, 0.241, sz], 0.25, 0.113, face, true);
      cyl([sx - 0.117, 0.116, sz + 0.191], 0.03, 0.048, gold, 'z', 'rf-source');
      cable(
        [
          [x, 0.46, z],
          [x, 0.513, z - 0.068],
          [x, 0.46, z - 0.23],
          [-0.675, 0.19, -0.214],
          [sx - 0.117, 0.116, sz + 0.278],
          [sx - 0.117, 0.116, sz + 0.212],
        ],
        0.014,
        material(0xc28226, 0.03, 0.52),
        'clamp-coax'
      );
      tag('clamp', t('电流注入钳', 'Current clamp'), [x, 0.285, z + 0.117], ink, 1, 3);
    }
  }
  if (s.grip) {
    const z = gripZ,
      y = 0.253;
    const x0 = mx + 0.505;
    const zp = both ? -0.176 : -0.256;
    cyl([x0, 0.356, zp], 0.052, 0.06, metal, 'x', 'control-socket');
    cyl([x0 + 0.05, 0.356, zp], 0.036, 0.096, seal, 'x', 'control-plug');
    cable(
      [
        [x0 + 0.09, 0.356, zp],
        [-0.649, 0.297, zp],
        [-0.545, 0.24, (zp + z) / 2],
        [-0.515, y, z + 0.032],
        [-0.467, y, z],
        [-0.342, y, z],
      ],
      0.0185,
      wire,
      'control-lead'
    );
    strain(-0.316, y, z, 'control-lead');
    support([0.056, 0.058, z], [0.816, 0.116, 0.365]);
    ao(0.056, z, 0.816, 0.365);
    for (const x of [-0.178, 0.319]) box([x, 0.137, z], [0.055, 0.052, 0.17], edge, 0.013, 'cradle');
    cyl([0.043, y, z], 0.097, 0.626, shell, 'x', 'grip', 0.085);
    cyl([0.306, y, z], 0.111, 0.052, band, 'x', 'grip');
    cyl([0.388, y, z], 0.131, 0.114, shell, 'x', 'grip', 0.108);
    cyl([0.457, y, z], 0.111, 0.029, seal, 'x', 'grip');
    cyl([-0.229, y, z], 0.091, 0.033, cap, 'x', 'grip');
    cyl([0.07, y, z], 0.101, 0.355, foil, 'x', 'g-foil', 0.095, 44);
    box([0.382, 0.366, z], [0.061, 0.034, 0.069], cap, 0.012, 'grip');
    terminate(true, z, [0.09, 0.35, z]);
  }

  function terminate(isGrip: boolean, z: number, ep: Point) {
    const k = isGrip ? 'g' : 'p',
      color = isGrip ? sea : sky;
    const outer = material(isGrip ? 0x008c7d : 0x006fe9, 0.09, 0.37);
    const dark = material(isGrip ? 0x09574f : 0x144f98, 0.14, 0.51);
    const [ex, ey, ez] = ep;
    // Foil (or bare conductive electrode) ends at this separate contact boss.
    cyl([ex, ey + 0.007, ez], 0.035, 0.014, copper, 'y', k + '-contact');
    cyl([ex, ey + 0.026, ez], 0.02, 0.033, metal, 'y', k + '-contact');
    cyl([ex, ey + 0.049, ez], 0.027, 0.041, outer, 'y', k + '-contact');
    const bx = 1.075,
      by = 0.166,
      bz = z - 0.079;
    const mEnd: Point = [bx - 0.44, by, bz];
    const start: Point = [ex, ey + 0.068, ez];
    const route: Point[] = isGrip
      ? [
          start,
          [ex + 0.036, ey + 0.155, z],
          [0.263, 0.536, z - 0.015],
          [0.432, 0.476, bz],
          [0.513, 0.344, bz],
          [0.57, 0.198, bz],
          mEnd,
        ]
      : [
          start,
          [ex + 0.014, ey + 0.127, ez],
          [ex + 0.118, ey + 0.148, ez - 0.013],
          [0.509, by + 0.082, bz + 0.01],
          [0.556, by + 0.015, bz],
          mEnd,
        ];
    cable(route, 0.0168, outer, k + '-M-lead');
    for (const x of [bx - 0.248, bx + 0.248])
      for (const j of [-1, 1]) cyl([x, 0.021, bz + 0.133 * j], 0.032, 0.042, seal);
    box([bx, 0.162, bz], [0.654, 0.252, 0.428], shell, 0.031, k + '-rc');
    box([bx, 0.075, bz], [0.662, 0.045, 0.436], dark, 0.017, k + '-rc');
    box([bx, 0.277, bz], [0.646, 0.04, 0.424], edge, 0.015, k + '-rc');
    box([bx, 0.291, bz], [0.638, 0.022, 0.42], shell, 0.01, k + '-rc');
    for (const pr of [-1, 1]) for (const ps of [-1, 1]) screw(bx + pr * 0.28, 0.303, bz + ps * 0.17, 0.8);
    for (const [dist, r, h, m] of [
      [0.333, 0.067, 0.03, dark],
      [0.357, 0.046, 0.04, metal],
      [0.39, 0.037, 0.052, outer],
      [0.43, 0.026, 0.048, outer],
    ] as const)
      cyl([bx - dist, by, bz], r, h, m, 'x', k + '-M-port');
    const top = tex(536, 302, (c) => {
      c.fillStyle = color;
      c.textAlign = 'center';
      c.font = 'bold 45px Arial';
      c.fillText('RC', 268, 69);
      c.strokeStyle = '#22364c';
      c.lineWidth = 6;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(48, 142);
      c.lineTo(159, 142);
      c.moveTo(159, 99);
      c.lineTo(159, 185);
      c.moveTo(183, 99);
      c.lineTo(183, 185);
      c.moveTo(183, 142);
      c.lineTo(281, 142);
      c.strokeRect(281, 116, 133, 52);
      c.moveTo(414, 142);
      c.lineTo(486, 142);
      c.stroke();
      c.fillStyle = '#2e445a';
      c.font = 'bold 34px Arial';
      c.fillText('220 pF', 161, 239);
      c.fillText('510 Ω', 354, 239);
      for (const x of [48, 486]) {
        c.fillStyle = x === 48 ? color : '#474e5e';
        c.beginPath();
        c.arc(x, 142, 10, 0, 2 * Math.PI);
        c.fill();
      }
    });
    decal([bx, 0.3027, bz], 0.604, 0.34, top, true);
    const badge = tex(630, 139, (c) => {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(0, 6, 118, 119, 23);
      c.fill();
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = 'bold 88px Arial';
      c.fillText('M', 59, 97);
      c.fillStyle = '#31465f';
      c.font = 'bold 48px Arial';
      c.fillText('RC    /    ' + (isGrip ? 'OP' : 'PT'), 344, 83);
      c.strokeStyle = '#435972';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(568, 21);
      c.lineTo(568, 62);
      for (let j = 0; j < 3; j++) {
        c.moveTo(525 + 12 * j, 62 + 17 * j);
        c.lineTo(611 - 12 * j, 62 + 17 * j);
      }
      c.stroke();
    });
    decal([bx, 0.176, bz + 0.2148], 0.564, 0.124, badge);
    ao(bx, bz, 0.65, 0.44);
    cyl([bx + 0.333, by, bz], 0.057, 0.032, seal, 'x', k + '-ground-jack');
    cyl([bx + 0.368, by, bz], 0.041, 0.061, metal, 'x', k + '-ground-jack');
    const gx = 1.788,
      gz = bz + 0.13;
    // Short flat grounding braid lies against the actual plate stud.
    const c = new T.CatmullRomCurve3(
      [
        [bx + 0.39, by, bz],
        [1.544, 0.151, bz],
        [1.635, 0.074, bz + 0.047],
        [1.716, 0.027, gz - 0.018],
        [gx, 0.025, gz],
      ].map((p) => vec(p as Point))
    );
    const vv: number[] = [],
      ii: number[] = [];
    for (let i = 0; i <= 22; i++) {
      const p = c.getPoint(i / 22);
      for (const dy of [0, -0.009]) for (const j of [-1, 1]) vv.push(p.x, p.y + dy, p.z + j * 0.04);
      if (i === 0) continue;
      let o = (i - 1) * 4;
      for (const [j, h] of [
        [0, 1],
        [1, 3],
        [3, 2],
        [2, 0],
      ])
        ii.push(o + j, o + h, o + 4 + j, o + 4 + j, o + h, o + 4 + h);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vv, 3));
    g.setIndex(ii);
    g.computeVertexNormals();
    const braid = material(0xcc8744, 0.38, 0.46);
    braid.side = T.DoubleSide;
    cast(g, braid, [0, 0, 0], k + '-braid');
    cyl([gx, 0.009, gz], 0.083, 0.018, copper, 'y', k + '-ground-pad');
    cyl([gx, 0.027, gz], 0.058, 0.019, metal);
    cyl([gx, 0.048, gz], 0.041, 0.026, gold, 'y', k + '-stud', 0.041, 6);
    screw(gx, 0.063, gz, 1.36);
    tag(k + '0', isGrip ? s.gripPoint : s.patientPoint, [ex - 0.068, ey + 0.014, ez], color, isGrip ? -1 : 1, 5);
    tag(k + '1', t('M 端', 'M terminal'), [bx - 0.371, by + 0.035, bz], color, -1, 3);
    tag(
      k + '2',
      both ? (isGrip ? t('操作者 RC', 'Operator RC') : t('患者 RC', 'Patient RC')) : t('串联 RC', 'Series RC'),
      [bx, 0.305, bz],
      color,
      -1,
      4
    );
    tag(k + '3', t('参考地', 'Reference'), [gx, 0.061, gz], ink, 1, 2);
  }
  return { group: a, tags, focus, identify };
}
