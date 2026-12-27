import { paintDevicePanel } from './devicePanels';
import * as THREE from 'three';

export type Finish = 'display' | 'cabinet' | 'winding';

// One atlas for the face, sides and caps. Each scene caches its own textures.
export function createFinishTexture(finish: Finish, horizontal: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  for (let tile = 0; tile < 3; tile++) {
    ctx.save();
    ctx.translate(tile * 256, 0);
    if (finish === 'display' || finish === 'cabinet') {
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
      continue;
    }
    if (horizontal) {
      ctx.translate(256, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.fillStyle = '#187788';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 16) {
      ctx.fillStyle = '#063f56';
      ctx.fillRect(0, i, 256, 4);
      ctx.fillStyle = '#83c8ce';
      ctx.fillRect(0, i + 4, 256, 2);
    }
    ctx.fillStyle = '#b5ccd3';
    for (const y of [12, 236]) ctx.fillRect(0, y, 256, 8);
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Apply once per geometry, before sharing it with other instances.
export function mapBoxFaces(geometry: THREE.BoxGeometry, front: '+x' | '+z', medical: boolean) {
  const uv = geometry.attributes.uv;
  for (const group of geometry.groups) {
    const face = group.materialIndex;
    const frontFace = front === '+x' ? 0 : 4;
    const rear = medical && face === frontFace + 1;
    const cap = face === 2 || face === 3;
    const tile = face === frontFace ? 0 : cap || rear ? 2 : 1;
    const indices = new Set<number>();
    for (let i = group.start; i < group.start + group.count; i++) {
      indices.add(geometry.index!.getX(i));
    }
    for (const i of indices) {
      uv.setX(i, (tile + 0.01 + uv.getX(i) * 0.98) / 3);
      if (medical && tile === 2) uv.setY(i, (rear ? 0.01 : 0.51) + uv.getY(i) * 0.48);
    }
  }
}

// Axial shading on the existing absorber UVs keeps instancing intact.
export function finishTaper(material: THREE.MeshStandardMaterial) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const shade = ctx.createLinearGradient(0, 0, 0, 128);
  shade.addColorStop(0, '#f0faff');
  shade.addColorStop(0.06, '#dbf2ff');
  shade.addColorStop(0.12, '#ffffff');
  shade.addColorStop(1, '#53687f');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 16, 128);
  material.map = new THREE.CanvasTexture(canvas);
  material.map.colorSpace = THREE.SRGBColorSpace;
  material.flatShading = true;
}
