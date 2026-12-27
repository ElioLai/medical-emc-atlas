import * as THREE from 'three';
import { atlas, type Part } from './surfaceAtlas';

// Bake the shading behind the foam once, using the existing instance positions.
// Both walls share the same small texture and material.
export function shadeWalls(back: Part, left: Part, foam: THREE.InstancedMesh, backCount: number) {
  const { tile, rect, ctx, coat } = atlas(640, 240);
  const edge = tile([0, 230, 48, 10], () => rect(0, 0, 48, 10, '#eaf6ff', '#91b6e0'));
  const matrix = new THREE.Matrix4();
  function panel(wall: Part, start: number, end: number, side: boolean) {
    const { width, height, depth } = (wall.geometry as THREE.BoxGeometry).parameters;
    const w = Math.round((side ? depth : width) * 50);
    const h = Math.round(height * 50);
    return tile([side ? 640 - w : 0, 0, w, h], () => {
      rect(0, 0, w, h, '#bddfff', '#8db7eb', '#6d94c7');
      rect(3, 3, w - 6, h - 6, '#779ed2', '#5a86bd', '#5178ae');
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 2;
      ctx.shadowColor = '#102c58';
      for (let i = start; i < end; i++) {
        foam.getMatrixAt(i, matrix);
        const x = w / 2 + (side ? -matrix.elements[14] : matrix.elements[12]) * 50;
        const y = h - matrix.elements[13] * 50;
        rect(x - 6, y - 6, 12, 12, '#315887');
      }
    });
  }
  const rear = panel(back, 0, backCount, false);
  const side = panel(left, backCount, foam.count, true);
  coat(back, [edge, edge, edge, edge, rear, edge], 0.08, 0.75);
  coat(left, [side, edge, edge, edge, edge, edge], 0.08, 0.75);
}

// A single repeatable open-cell foam grain; never generate noise in the frame loop.
export function absorberMaterial() {
  const { map, rect } = atlas(96, 128);
  rect(0, 0, 96, 128, '#d6efff', '#98c7ff', '#72a6e8', '#547fb9');
  let seed = 811;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4100; i++) {
    const x = noise() * 96;
    const y = noise() * 128;
    const r = 0.45 + noise() * 0.7;
    rect(x, y, r, r, '#203c6028');
    rect(x, y + r, r, 0.55, '#eaf5ff45');
  }
  const material = new THREE.MeshStandardMaterial({
    map, roughness: 0.98, metalness: 0, flatShading: true,
  });
  material.userData.highlightStrength = 0.07;
  return material;
}

// Small batch-to-batch tint variations without breaking either instance batch.
export function tintFoam(batch: THREE.InstancedMesh<THREE.ConeGeometry>) {
  // Use a full grain tile per triangular side. The default wrap stretches a
  // quarter tile across each face. Keep the cap and instance matrices intact.
  const { attributes, index, groups, parameters } = batch.geometry;
  const side = groups[0];
  const vertices = new Set<number>();
  for (let i = side.start; i < side.start + side.count; i++) vertices.add(index!.getX(i));
  const uv = attributes.uv;
  for (const i of vertices) {
    const column = Math.round(uv.getX(i) * parameters.radialSegments);
    uv.setX(i, uv.getY(i) === 1 ? 0.5 : column % 2);
  }

  const tint = new THREE.Color();
  for (let i = 0; i < batch.count; i++) {
    const shade = 0.94 + 0.06 * Math.sin(i * 73.213 + 0.8);
    batch.setColorAt(i, tint.setRGB(shade, shade, shade));
  }
  batch.instanceColor!.needsUpdate = true;
}

export function finishTurntable(disk: Part) {
  const { tile, coat, ctx, rect, disc, screw } = atlas(256, 256);
  const plate = tile([0, 0, 256, 256], () => {
    rect(0, 0, 256, 256, '#8294a3', '#cbd4da', '#91a4b5', '#b0bfcd');
    ctx.translate(128, 128);
    const circle = (radius: number, color: string, width: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    };
    // Concentric machining marks, recessed seams and a brushed perimeter.
    for (let r = 1; r < 126; r += 1.5 + 0.7 * Math.sin(r * 8.37)) {
      circle(r, r % 3 < 1.5 ? '#ffffff21' : '#4155681d', 0.75);
    }
    for (const radius of [26, 94, 115, 124]) {
      circle(radius - 1, '#f7fcff', 1);
      circle(radius, '#435664', 1.7);
    }
    for (let i = 0; i < 72; i++) {
      if (i % 12 === 0) {
        rect(26, -0.8, 67, 1, '#617588');
        rect(26, 0.2, 67, 0.9, '#f1f6fa');
      }
      if (i % 3 === 0) screw(101, 0, 2.3);
      const major = i % 6 === 0;
      rect(116, -0.7, major ? 7 : 3.5, major ? 2 : 1.1, major ? '#17586a' : '#536778');
      ctx.rotate(Math.PI / 36);
    }
    disc(0, 0, 17, '#516877');
    disc(0, 0, 15.5, '#adbcc6');
    for (const x of [-9, 9]) screw(x, 0, 2.4);
  });
  coat(disk, [plate], 0.38, 0.48);
}
