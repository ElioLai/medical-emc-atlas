import * as THREE from 'three';

// One small, deterministic beech atlas shared by the tabletop and all four legs.
// The lower strip contains the sealed edge. UVs on the legs run along the grain.
export function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  let seed = 37;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  ctx.fillStyle = '#edcd9e';
  ctx.fillRect(0, 0, 512, 256);
  for (let plank = 0; plank < 8; plank++) {
    const y = plank * 28;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, 512, 28);
    ctx.clip();
    ctx.fillStyle = `rgba(141,80,31,${random() * 0.12})`;
    ctx.fillRect(0, y, 512, 28);
    const center = random() * 512;
    const phase = random() * 6;
    for (let j = 0; j < 54; j++) {
      const line = random() * 36 - 4;
      const width = 60 + line * 2;
      ctx.strokeStyle = j % 3 === 0 ? '#fff3d952' : '#8c4d202d';
      ctx.lineWidth = 0.18 + random() * 0.75;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 4) {
        const arch = 7 * Math.exp(-(((x - center) / width) ** 2));
        const wave = 1.8 * Math.sin(phase + x * 0.018 + line * 0.04);
        ctx.lineTo(x, y + line + wave + arch + random() * 0.45);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#7742183d';
    ctx.fillRect(0, y, 512, 0.7);
  }
  const edge = ctx.createLinearGradient(0, 224, 0, 256);
  edge.addColorStop(0, '#ad7140');
  edge.addColorStop(0.14, '#ffe3b9');
  edge.addColorStop(0.24, '#daab78');
  edge.addColorStop(0.82, '#c69461');
  edge.addColorStop(1, '#80502e');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 224, 512, 32);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 ? '#fff6da2e' : '#6433102a';
    ctx.fillRect(random() * 512, 230 + random() * 21, 12 + random() * 128, 0.6);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;
  return map;
}

export function mapWood(geometry: THREE.BoxGeometry, leg: boolean) {
  const uv = geometry.attributes.uv;
  // Stock BoxGeometry has independent vertices on each face.
  for (const group of geometry.groups) {
    const face = group.materialIndex ?? 0;
    const cap = face === 2 || face === 3;
    const indices = new Set<number>();
    for (let i = group.start; i < group.start + group.count; i++) {
      indices.add(geometry.index!.getX(i));
    }
    for (const i of indices) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      if (leg && !cap) uv.setXY(i, 0.08 + v * 0.84, 0.18 + face * 0.12 + u * 0.09);
      else if (cap) uv.setXY(i, 0.01 + u * 0.98, 0.14 + v * 0.85);
      else uv.setXY(i, 0.01 + u * 0.98, 0.008 + v * 0.11);
    }
  }
}
