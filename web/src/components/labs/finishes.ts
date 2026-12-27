import { paintDevicePanel } from './devicePanels';
import * as THREE from 'three';

export type Finish = 'display' | 'cabinet';

// One atlas for the face, sides and caps. Each scene caches its own textures.
export function createFinishTexture(finish: Finish) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  for (let tile = 0; tile < 3; tile++) {
    ctx.save();
    ctx.translate(tile * 256, 0);
    if (tile === 2) {
      // Pack top and rear into the last tile without increasing atlas size.
      ctx.scale(1, 0.5);
      paintDevicePanel(ctx, finish === 'cabinet', 2);
      ctx.translate(0, 256);
      paintDevicePanel(ctx, finish === 'cabinet', 3);
    } else {
      paintDevicePanel(ctx, finish === 'cabinet', tile);
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Apply once per geometry, before sharing it with other instances.
export function mapBoxFaces(geometry: THREE.BoxGeometry, front: '+x' | '+z') {
  const uv = geometry.attributes.uv;
  for (const group of geometry.groups) {
    const face = group.materialIndex;
    const frontFace = front === '+x' ? 0 : 4;
    const rear = face === frontFace + 1;
    const cap = face === 2 || face === 3;
    const tile = face === frontFace ? 0 : cap || rear ? 2 : 1;
    const indices = new Set<number>();
    for (let i = group.start; i < group.start + group.count; i++) {
      indices.add(geometry.index!.getX(i));
    }
    for (const i of indices) {
      // The handle follows the front of the case, including the rotated chamber units.
      const rotate = cap && front === '+x';
      const x = rotate ? uv.getY(i) : uv.getX(i);
      const y = rotate ? 1 - uv.getX(i) : uv.getY(i);
      uv.setX(i, (tile + 0.01 + x * 0.98) / 3);
      if (tile === 2) uv.setY(i, (rear ? 0.01 : 0.51) + y * 0.48);
    }
  }
}
