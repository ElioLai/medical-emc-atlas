import * as THREE from 'three';

// Shared palette for measurement instruments. Turquoise is reserved for EUT controls.
export const equipment = { panel: '#274863', trim: '#55758c', amber: '#ffb33c', steel: '#b8cbde' };

export type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
// Centred box shells only. Never apply this finish to targets, screens or cables.
export function applyCaseFinish(material: THREE.MeshStandardMaterial) {
  material.userData.moulded = true;
  material.metalness = 0.12;
  material.roughness = 0.36;
}

type Tile = [x: number, y: number, width: number, height: number];

// One baked sheet per instrument, with small gutters inside each UV island.
// Nothing here changes positions, indices, normals, ray targets or transforms.
export function atlas(width: number, height: number) {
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

  // Box order: +X, -X, +Y, -Y, +Z, -Z. Ungrouped surfaces use the first tile.
  function coat(part: Part, faces: Tile[], finish: number | 'case', roughness = 0.38) {
    const { geometry, material } = part;
    const uv = geometry.attributes.uv;
    const mapped = new Set<number>();
    const groups = geometry.groups.length ? geometry.groups : [
      { start: 0, count: geometry.index?.count ?? uv.count, materialIndex: 0 },
    ];
    for (const group of groups) {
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
    if (finish === 'case') applyCaseFinish(material);
    else {
      material.metalness = finish;
      material.roughness = roughness;
    }
    material.userData.highlightStrength = 0.045;
  }

  return { ctx, map, tile, coat, ...panelTools(ctx) };
}

// Reusable surface details. Coordinates are in local texture pixels, not lab units.
export function panelTools(ctx: CanvasRenderingContext2D) {
  function fade(y: number, h: number, ...colors: string[]) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function round(x: number, y: number, w: number, h: number, r: number, ...colors: string[]) {
    ctx.fillStyle = colors.length === 1 ? colors[0] : fade(y, h, ...colors);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function rect(x: number, y: number, w: number, h: number, ...colors: string[]) {
    ctx.fillStyle = colors.length === 1 ? colors[0] : fade(y, h, ...colors);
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
  function dial(x: number, y: number, r: number, accent = '#60cecd') {
    disc(x, y + 1, r + 1, '#fcffff');
    disc(x, y, r, '#27435a');
    disc(x, y, r * 0.89, '#93a9bf');
    disc(x, y - r * 0.07, r * 0.76, '#f8fcff');
    disc(x, y, r * 0.68, accent);
    rect(x - r * 0.07, y - r * 0.56, r * 0.14, r * 0.4, '#254e60');
  }
  function vent(x: number, y: number, w: number, h: number) {
    round(x, y + 1.3, w, h, 2, '#f8fcff');
    round(x, y, w, h, 2, '#24394f', '#657d92');
  }
  function badge(text: string, x: number, y: number, w: number, h: number, color = '#224260') {
    round(x, y, w, h, h * 0.22, color);
    ctx.save();
    ctx.textAlign = 'center';
    label(text, x + w / 2, y + h * 0.73, h * 0.65, '#ffffff');
    ctx.restore();
  }
  function cover(w: number, h: number, accent?: string) {
    rect(0, 0, w, h, '#e6eff9', '#f5f9fe', '#bacde0');
    round(3, 3, w - 6, h - 6, Math.min(w, h) * 0.07, '#a5b9cd');
    round(4, 4, w - 8, h - 8, Math.min(w, h) * 0.065, '#f8fbff', '#d6e3f0');
    for (const x of [9, w - 9]) for (const y of [9, h - 9]) screw(x, y, Math.min(3, w / 37));
    if (accent) rect(0, h * 0.82, w, h * 0.06, accent);
  }
  return { rect, round, disc, screw, socket, label, dial, vent, badge, cover };
}
