import * as THREE from 'three';

export type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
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
  function coat(part: Part, faces: Tile[], metalness: number, roughness = 0.38) {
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
  return { ctx, map, tile, coat, rect, disc, screw, socket, label };
}
