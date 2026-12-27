import * as THREE from 'three';

type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
type Tile = [x: number, y: number, width: number, height: number];

// One baked sheet per instrument, with small gutters inside each UV island.
// Nothing here changes positions, indices, normals, ray targets or transforms.
function atlas(width: number, height: number) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const ctx = sheet.getContext('2d')!;
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;

  function tile(bounds: Tile, paint: () => void) {
    const [x, y, w, h] = bounds;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    paint();
    ctx.restore();
    return bounds;
  }

  // Box groups are ordered +X, -X, +Y, -Y, +Z, -Z. A cylinder uses one tile.
  function coat(part: Part, faces: Tile[], metalness: number, roughness = 0.38) {
    const { geometry, material } = part;
    const uv = geometry.attributes.uv;
    const mapped = new Set<number>();
    for (const group of geometry.groups) {
      const [x, y, w, h] = faces[group.materialIndex ?? 0] ?? faces[0];
      for (let i = group.start; i < group.start + group.count; i++) {
        const v = geometry.index ? geometry.index.getX(i) : i;
        if (mapped.has(v)) continue;
        mapped.add(v);
        uv.setXY(v, (x + 1.5 + uv.getX(v) * (w - 3)) / width,
          1 - (y + 1.5 + (1 - uv.getY(v)) * (h - 3)) / height);
      }
    }
    material.map = map;
    material.color.set(0xffffff);
    material.metalness = metalness;
    material.roughness = roughness;
    material.userData.highlightStrength = 0.13;
  }

  function rect(x: number, y: number, w: number, h: number, ...colors: string[]) {
    if (colors.length === 1) ctx.fillStyle = colors[0];
    else {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      ctx.fillStyle = g;
    }
    ctx.fillRect(x, y, w, h);
  }
  function disc(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function screw(x: number, y: number, r = 3.5) {
    disc(x, y, r, '#243441');
    disc(x, y - 0.5, r * 0.8, '#d8e0e4');
    rect(x - r * 0.5, y - 1, r, 1.4, '#526372');
  }
  function socket(x: number, y: number, r: number) {
    for (const [i, color] of ['#1d2c35', '#9daeb9', '#f6fcff', '#4c5b66', '#dbe5ed', '#152531'].entries()) {
      disc(x, y, r * (1 - i * 0.125), color);
    }
    disc(x, y, r * 0.17, '#eebd66');
  }
  function label(text: string, x: number, y: number, size: number, color = '#eaf4f6') {
    ctx.fillStyle = color;
    ctx.font = 'bold ' + size + 'px sans-serif';
    ctx.fillText(text, x, y);
  }
  return { tile, coat, rect, disc, screw, socket, label };
}

export function finishNetwork(body: Part, panel: Part, kind: 'LISN' | 'CDN') {
  const { tile, coat, rect, disc, screw, socket, label } = atlas(384, 192);
  const lisn = kind === 'LISN';
  const face = tile([0, 0, 256, lisn ? 160 : 72], () => {
    const h = lisn ? 160 : 72;
    rect(0, 0, 256, h, '#8b9fab', '#405463', '#273b48');
    rect(4, 4, 248, h - 8, '#283d4b', '#152633');
    for (const x of [12, 244]) for (const y of [12, h - 12]) screw(x, y);
    if (lisn) {
      rect(23, 35, 210, 3, '#35babc');
      label(kind, 25, 28, 18);
      // Recessed outlet and knurled measuring connector. No rating markings.
      rect(28, 51, 93, 90, '#576a74', '#263642');
      rect(31, 54, 87, 84, '#192630');
      disc(74, 96, 39, '#5c6972');
      disc(74, 96, 36, '#0d1924');
      disc(74, 97, 29, '#2a3942');
      for (const x of [59, 89]) disc(x, 96, 5, '#08101a');
      for (const y of [65, 118]) rect(70, y, 8, 10, '#d7c89a');
      socket(184, 87, 24);

      for (const x of [157, 211]) {
        disc(x, 126, 8, '#84949a');
        disc(x, 126, 6, x < 184 ? '#18212b' : '#ab503f');
        disc(x, 126, 2.5, '#13191d');
      }
    } else {
      label(kind, 28, 43, 19);
      rect(30, 49, 42, 3, '#33bbbb');
      socket(123, 36, 23);
      socket(198, 36, 23);
    }
  });
  const side = tile([256, 0, 128, 88], () => {
    rect(0, 0, 128, 88, '#81919c', '#425664', '#263746');
    for (const x of [9, 119]) for (const y of [9, 79]) screw(x, y, 3);
    // Leave the cable termination clear of the ventilation slots.
    const center = lisn ? 52 : 64;
    socket(center, lisn ? 37 : 35, 14);
    for (let i = 0; i < 14; i++) {
      if (Math.abs(17 + 7 * i - center) < 18) continue;
      rect(15 + 7 * i, 19, 4, 18, '#b1bfc6');
      rect(15 + 7 * i, 18, 4, 18, '#102331');
    }
    rect(0, 68, 128, 2, '#17242d');
    rect(0, 70, 128, 1, '#b7c5cc');
  });
  const lid = tile([256, 88, 128, 104], () => {
    rect(0, 0, 128, 104, '#607888', '#354c5e');
    for (const x of [6, 121]) {
      rect(x, 0, 1, 104, '#172932');
      for (const y of [9, 52, 95]) screw(x, y, 3);
    }
    for (let i = 0; i < 6; i++) rect(32, 15 + i * 5, 64, 2.5, '#243946', '#102531', '#849ba6');
    rect(21, 67, 86, 23, '#192e3d');
    rect(21, 67, 5, 23, '#1ca2a7');
    label(kind, 34, 84, 15);
  });
  const rim = tile([0, 160, 256, 32], () => rect(0, 0, 256, 32, '#95a5b2', '#344553', '#192a33'));
  coat(body, [side, side, lid, rim, rim, side], 0.3);
  panel.castShadow = true;
  coat(panel, [rim, rim, rim, rim, face, rim], 0.18);
}

export function finishClamp(trough: Part) {
  const { tile, coat, rect, screw, socket } = atlas(512, 96);
  const lid = tile([0, 0, 432, 56], () => {
    rect(0, 0, 432, 56, '#905b35', '#f7cd91', '#cd8a50', '#eab87a', '#9e6035');
    for (const y of [7, 48]) rect(0, y, 432, 2, '#795237', '#ffe2ba');
    for (let i = 0; i < 7; i++) {
      const x = 16 + i * 65;
      rect(x, 1, 28, 9, '#435160', '#f2f6f6', '#667380');
      rect(x + 13, 1, 2, 9, '#364048');
    }
    for (const x of [9, 423]) for (const y of [15, 41]) screw(x, y, 3);
  });
  const side = tile([0, 56, 432, 40], () => {
    rect(0, 0, 432, 40, '#f6cd94', '#a76639', '#884526');
    rect(0, 13, 432, 4, '#341f15', '#794127');
    rect(0, 17, 432, 23, '#b9c6cf', '#718997', '#394a57');
    for (const x of [50, 202, 354]) {
      rect(x, 5, 28, 29, '#253845');
      rect(x + 2, 6, 24, 26, '#f0f4f5', '#738390', '#d8e0e2');
      rect(x + 4, 13, 20, 9, '#314754', '#f2f3ed', '#536471');
      screw(x + 14, 27, 3);
    }
  });
  const end = tile([432, 0, 80, 56], () => {
    rect(0, 0, 80, 56, '#bd7741', '#fcda99', '#604124');
    socket(40, 28, 14);
  });
  trough.castShadow = true;
  coat(trough, [end, end, lid, lid, side, side], 0.42, 0.32);
}


export function finishGun(barrel: Part, grip: Part) {
  const { tile, coat, rect, disc, screw, label } = atlas(384, 192);
  const side = tile([0, 0, 288, 92], () => {
    rect(0, 0, 288, 92, '#85929a', '#364b5c', '#182a38');
    rect(0, 16, 288, 60, '#f3f5f2', '#d4dce1', '#98abb9');
    rect(0, 62, 288, 9, '#087985');
    for (const x of [0, 260]) {
      rect(x, 0, 28, 92, '#607384', '#192d3b', '#0c1926');
      for (let i = 0; i < 3; i++) rect(x + 4 + i * 8, 0, 3, 92, '#17212b');
    }
    for (const x of [39, 249]) for (const y of [26, 54]) screw(x, y, 3);
    for (let i = 0; i < 6; i++) rect(53 + i * 9, 28, 5, 25, '#182c39');
    label('ESD', 159, 50, 25, '#18374b');
    rect(146, 29, 5, 21, '#15858a');
  });
  const back = tile([288, 0, 96, 96], () => {
    rect(0, 0, 96, 96, '#566572', '#172638');
    rect(11, 13, 74, 41, '#0c1521');
    rect(17, 18, 62, 30, '#88ced1', '#549b9c');
    label('ESD', 33, 38, 14, '#123345');
    for (const x of [24, 48, 72]) {
      disc(x, 71, 10, '#0c1924');
      disc(x, 70, 8, x === 48 ? '#379897' : '#9aafb9');
    }
  });
  const handle = tile([0, 92, 72, 100], () => {
    rect(0, 0, 72, 100, '#276978', '#132936', '#0e1e2a');
    for (let i = 0; i < 9; i++) rect(10, 24 + i * 7, 52, 4, '#596d76', '#0a1820');
    rect(0, 91, 72, 5, '#2495a0');
    screw(36, 14);
  });
  const collar = tile([72, 92, 96, 100], () => {
    rect(0, 0, 96, 100, '#62737e', '#142330');
    for (let i = 0; i < 5; i++) disc(48, 50, 43 - 6 * i, i % 2 ? '#a8b6bf' : '#192631');
  });
  const cover = tile([168, 96, 216, 96], () => {
    rect(0, 0, 216, 96, '#243344', '#556774', '#1b3445');
    rect(24, 17, 168, 62, '#152530');
    for (let i = 0; i < 8; i++) rect(33, 23 + i * 6.5, 150, 3, '#47616e');
  });
  barrel.castShadow = grip.castShadow = true;
  coat(barrel, [side, side, cover, cover, back, collar], 0.12);
  coat(grip, [handle], 0.04, 0.72);
}

export function createAntennaFinish() {
  const { tile, coat, rect, screw } = atlas(128, 128);
  const horn = tile([0, 0, 128, 48], () => {
    rect(0, 0, 128, 48, '#ffedbd', '#dfb974', '#bf894b', '#57351a');
    rect(0, 4, 128, 2, '#805426', '#f2d7a3');
    for (const x of [3, 123]) {
      rect(x, 0, 2, 48, '#936139');
      rect(x + 2, 0, 1, 48, '#f0cd91');
    }
    for (const x of [12, 115]) screw(x, 8, 1.65);
  });
  const wing = tile([0, 48, 128, 48], () => {
    rect(0, 0, 128, 48, '#4b5f6c', '#9cabb1', '#d0d8dc', '#647683');
    rect(0, 0, 128, 7, '#b98b42', '#4e3c25');
    rect(0, 7, 128, 2, '#344551');
    rect(0, 41, 128, 5, '#263b48', '#becbd3', '#263b48');
  });
  const rod = tile([0, 96, 16, 32], () => {
    rect(0, 0, 16, 32, '#b2c3cd', '#e7edf0', '#8596a3');
    for (const y of [0, 28]) rect(0, y, 16, 4, '#2a3c47');
    rect(0, 14, 16, 4, '#a77535');
  });
  const spar = tile([16, 96, 16, 32], () => {
    rect(0, 0, 16, 32, '#516574', '#263843', '#8ca3b1');
    for (const y of [3, 20, 26]) rect(0, y, 16, 2, '#dee5eb');
  });
  const feed = tile([32, 96, 48, 32], () => {
    rect(0, 0, 48, 32, '#83909a', '#293b44');
    rect(4, 2, 3, 28, '#d9bb80');
    for (const x of [11, 41]) for (const y of [6, 26]) screw(x, y, 2);
  });
  const carriage = tile([80, 96, 48, 32], () => {
    rect(0, 0, 48, 32, '#4595a1', '#115064');
    for (const x of [7, 41]) for (const y of [7, 25]) screw(x, y, 2.5);
    rect(14, 13, 20, 6, '#102535');
  });
  const tiles = { horn, wing, rod, spar, feed, carriage };
  return (part: Part, finish: keyof typeof tiles) => {
    // Mirror the full-width tile over adjacent horn facets instead of
    // stretching a quarter-width screw pattern across each aperture wall.
    if (finish === 'horn') {
      const uv = part.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, Math.round(uv.getX(i) * 4) % 2);
    }
    coat(part, [tiles[finish]], finish === 'carriage' ? 0.15 : 0.46, 0.31);
    part.material.flatShading = finish === 'horn' || finish === 'wing';
  };
}
