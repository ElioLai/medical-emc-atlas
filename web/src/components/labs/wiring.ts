import * as THREE from 'three';
import { atlas, type Part } from './surfaceAtlas';
import type { CableFinish } from './materials';

// One small sheet per scene. Paint once, including the leads whose positions animate.
export function createWiring() {
  const { map, tile, coat, rect, screw, disc } = atlas(192, 224);
  const sheet = tile([0, 0, 192, 128], () => {
    rect(0, 0, 192, 128, '#a5bbd7', '#d8e4f4', '#bed2ea', '#f1f6ff');
    for (let y = 0; y < 128; y++) {
      const x = (y * 73) % 171;
      rect(0, y, x, 1, '#42556905');
      rect(x, y, 192 - x, 1, '#ffffff0c');
    }
    for (const y of [3, 124]) {
      rect(0, y, 192, 1, '#56677755');
      rect(0, y + 1, 192, 1, '#ffffff88');
      for (let x = 5; x < 192; x += 15) disc(x, y < 64 ? 5 : 122, 0.65, '#526272aa');
    }
    for (const x of [3, 188]) {
      rect(x, 3, 1, 122, '#52627255');
      rect(x + 1, 3, 1, 122, '#ffffff77');
    }
  });

  // The two ends are mirrored in UV space. The tube radius stays constant.
  function jacket(y: number, base: string, collar: string, ferrule: boolean) {
    return tile([0, y, 192, 12], () => {
      rect(0, 0, 192, 12, base);
      for (let j = 0; j < 12; j += 3) rect(0, j, 192, 1, '#ffffff13');
      for (const end of [0, 1]) {
        const band = (x: number, w: number, color: string) =>
          rect(end ? 192 - x - w : x, 0, w, 12, color);
        band(0, 16, '#1b2731');
        for (let i = 8; i < 16; i += 2) band(i, 1, '#53606c');
        band(6, 2, collar);
        band(18, 1, collar);
        if (ferrule) {
          band(0, 6, '#afbbc0');
          for (let j = 0; j < 12; j += 2) rect(end ? 187 : 1, j, 4, 1, '#67747d');
          band(5, 1, '#e6eff0');
        }
      }
    });
  }
  const rubber = jacket(128, '#293747', '#b4ced5', false);
  const coax = jacket(140, '#136475', '#46b7c0', true);
  const fiber = jacket(152, '#e77223', '#f8bf69', false);
  const blue = jacket(164, '#137db4', '#9fc7d4', true);

  const earth = tile([0, 176, 112, 24], () => {
    rect(0, 0, 112, 24, '#17694b', '#46a763', '#248548', '#105335');
    for (const y of [5, 15]) rect(0, y, 112, 4, '#e4ce46');
    for (const x of [0, 88]) {
      rect(x, 0, 24, 24, '#657581', '#e4e8e7', '#a2aeb5', '#62727f');
      disc(x + 12, 12, 8, '#53616a');
      disc(x + 12, 12, 7, '#c2ccd2');
      screw(x + 12, 12, 5);
      rect(x === 0 ? 22 : 88, 0, 2, 24, '#485461');
    }
  });
  const plate = tile([144, 176, 48, 48], () => {
    rect(0, 0, 48, 48, '#ac603d', '#f2ab6e', '#c47447', '#e0985c');
    for (const x of [5, 43]) for (const y of [5, 43]) screw(x, y, 1.7);
  });
  const strip = tile([0, 200, 112, 12], () => {
    rect(0, 0, 112, 12, '#844125', '#e19759', '#ffc584', '#ac5937');
    for (let x = 0; x < 112; x += 2) rect(x, 0, 1, 12, '#77351438');
  });
  const sleeve = tile([112, 176, 22, 48], () => {
    rect(0, 0, 22, 48, '#b45a21', '#df8130', '#b45a21');
    for (const y of [0, 40]) {
      rect(0, y, 22, 8, '#525f6b', '#d2d7d6', '#7f8d97');
      rect(0, y === 0 ? 8 : 39, 22, 1, '#64391e');
    }
  });
  const strapSide = tile([0, 212, 112, 12], () => {
    rect(0, 0, 112, 12, '#33845b', '#105335');
    for (const x of [0, 88]) rect(x, 0, 24, 12, '#bfcbd0', '#596775');
  });
  const edge = tile([134, 176, 10, 48], () => rect(0, 0, 10, 48, '#b1bfca', '#82939e'));

  function plane(part: Part, vertical = false) {
    if (!vertical) part.userData.ground = true;
    coat(part, vertical ? [edge, edge, edge, edge, sheet, sheet] :
      [edge, edge, sheet, sheet, edge, edge], 0.54, 0.47);
    part.material.userData.highlightStrength = 0.07;
  }
  function cable(part: Part, name: CableFinish) {
    const skin = name === 'coax' ? coax : name === 'fiber' ? fiber : rubber;
    coat(part, [skin], name === 'coax' ? 0.16 : 0.02, 0.55);
  }
  function lead(line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>, kind: 'power' | 'return' | 'term') {
    const [x, y, w, h] = kind === 'return' ? blue : kind === 'term' ? coax : rubber;
    const count = line.geometry.attributes.position.count;
    const uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
    for (let i = 0; i < count; i++) {
      uv.setXY(i, (x + 1.5 + (w - 3) * i / (count - 1)) / map.image.width,
        1 - (y + h / 2) / map.image.height);
    }
    line.geometry.setAttribute('uv', uv);
    line.material.color.set(0xffffff);
    line.material.map = map;
  }
  return {
    plane, cable, lead,
    strap: (part: Part) => coat(part, [edge, edge, earth, earth, strapSide, strapSide], 0.2, 0.48),
    bond: (part: Part) => coat(part, [strip], 0.62, 0.39),
    pad: (part: Part) => coat(part, [strip, strip, plate, plate, strip, strip], 0.64, 0.35),
    resistor: (part: Part) => coat(part, [sleeve, edge, edge], 0.14, 0.43),
  };
}
