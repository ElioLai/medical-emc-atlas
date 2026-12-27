import * as THREE from 'three';
import { atlas } from './surfaceAtlas';

// The same finish is used on a whole sheet and on each panel of a tiled floor.
// Seams, brush marks and flush fixings are visual cues only, never extra meshes.
export function createPanelTexture(fasteners = true) {
  const size = 192;
  const { map, ctx, rect, screw } = atlas(size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const sheen = ctx.createLinearGradient(20, 0, 158, size);
  sheen.addColorStop(0, '#b3c5d9');
  sheen.addColorStop(0.46, '#f0f6fc');
  sheen.addColorStop(0.78, '#d3e0ed');
  sheen.addColorStop(1, '#c2d0e0');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const x = (y * 73) % size;
    rect(0, y, x, 1, '#36506a0a');
    rect(x, y, size - x, 1, '#ffffff14');
  }
  for (const [inset, color] of [[0, '#8599b2'], [1, '#f7fbff'], [3, '#64799638']] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(inset + 0.5, inset + 0.5, size - 2 * inset - 1, size - 2 * inset - 1);
  }
  if (fasteners) {
    for (const x of [9, size - 9]) for (const y of [9, size - 9]) screw(x, y, 2.4);
  }
  return map;
}

export function createMetalPanel() {
  const map = createPanelTexture();
  return (dimensions: [number, number, number], pitch?: number) => {
    const box = new THREE.BoxGeometry(...dimensions);
    const part = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ map, metalness: 0.42, roughness: 0.46 }));
    const thin = dimensions.indexOf(Math.min(...dimensions));
    const [width, height, depth] = dimensions;
    const uv = box.attributes.uv;
    // Centre the pattern so that the existing chamber grid follows the joins.
    const across = pitch ? (thin === 0 ? depth : width) / pitch : 1;
    const along = pitch ? (thin === 1 ? depth : height) / pitch : 1;
    const normal = box.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      // ESD plates face ±X, the CE wall faces ±Z and horizontal sheets face ±Y.
      const face = normal.getComponent(i, thin);
      if (face === 0) {
        // The thin edge samples a smooth strip rather than stretching a fastener.
        uv.setXY(i, 0.5, 0.07 + 0.13 * uv.getY(i));
      } else {
        uv.setXY(i, (uv.getX(i) - 0.5) * across + 0.5, (uv.getY(i) - 0.5) * along + 0.5);
      }
    }
    part.material.userData.highlightStrength = 0.04;
    return part;
  };
}
