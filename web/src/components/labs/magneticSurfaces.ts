import * as THREE from 'three';
import { atlas, equipment, type Part } from './surfaceAtlas';

// All four sides use the same jacket. Rotate only the UVs for vertical runs.
export function finishCoil(bars: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>[]) {
  const { tile, coat, ctx, rect, screw } = atlas(512, 24);
  const jacket = tile([0, 0, 488, 24], () => {
    rect(0, 0, 488, 24, '#172e44', '#7195ad', '#386282', '#1a3f57');
    // Subtle overlap of the insulating wrap, with strain relief at the corners.
    for (let x = 20; x < 464; x += 7) {
      rect(x, 0, 1, 24, '#052c3b60');
      rect(x + 1, 0, 1, 24, '#ddffff44');
    }
    for (const x of [2, 458]) {
      rect(x, 0, 28, 24, '#334151', '#728392', '#253646');
      ctx.save();
      ctx.translate(x + 14, 12);
      ctx.scale(0.72, 1);
      screw(0, 0, 5);
      ctx.restore();
    }
    for (const x of [30, 450]) rect(x, 0, 8, 24, '#91a0ab', '#ecf2f4', '#738692');
    for (const x of [45, 435]) rect(x, 0, 8, 24, '#c17b24', equipment.amber, '#de942a');
  });
  const end = tile([488, 0, 24, 24], () => {
    rect(0, 0, 24, 24, '#8194a1', '#324352');
    rect(2, 2, 20, 20, '#3b5262', '#22313f');
  });

  for (const bar of bars) {
    const { parameters, attributes } = bar.geometry;
    const alongX = parameters.width > parameters.height;
    if (!alongX) {
      const uv = attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), 1 - uv.getX(i));
    }
    const x = alongX ? end : jacket;
    const y = alongX ? jacket : end;
    coat(bar, [x, x, y, y, jacket, jacket], 0.12, 0.52);
    bar.castShadow = true;
  }
}

export function finishProbe(loop: Part, handle: Part, spacer: Part) {
  const { tile, coat, rect, disc, screw, socket, cover, vent } = atlas(256, 128);
  const ring = tile([0, 0, 256, 36], () => {
    rect(0, 0, 256, 36, '#ab5228', '#fac28c', '#b96537', '#df955e', '#ab5228');
    for (let x = 0; x < 256; x += 4) {
      rect(x, 0, 1, 36, '#66351480');
      rect(x + 1, 0, 1, 36, '#ffe6b969');
    }
    // The bottom of the torus meets the matching enclosure at three quarters of a turn.
    rect(156, 0, 70, 36, '#253d4a', '#445b69', '#172736', '#253d4a');
    for (const x of [26, 96, 154, 225]) {
      rect(x, 0, 7, 36, '#354857', '#8fa1ab', '#273744', '#354857');
    }
  });
  const side = tile([0, 36, 128, 66], () => {
    cover(128, 66, equipment.panel);
    rect(0, 13, 128, 2, '#0d1921');
    rect(0, 15, 128, 1, '#859aa8');
    rect(0, 50, 128, 4, equipment.amber);
    for (const x of [10, 118]) screw(x, 32);
    for (let x = 28; x < 101; x += 6) vent(x, 22, 3, 21);
  });
  const face = tile([128, 36, 82, 66], () => {
    rect(0, 0, 82, 66, '#7593a3', '#3a5264', '#1d3343');
    for (const x of [9, 73]) for (const y of [9, 57]) screw(x, y);
    socket(41, 33, 20);
  });
  const top = tile([210, 36, 46, 92], () => {
    rect(0, 0, 46, 92, '#344554', '#4a6576', '#172836');
    rect(4, 3, 38, 86, '#223748');
    rect(7, 6, 32, 80, equipment.panel, equipment.trim);
    disc(23, 52, 11, '#dfeff2');
    disc(23, 52, 8, equipment.amber);
    rect(21, 61, 4, 9, '#e4f1f2');
    for (const y of [13, 80]) screw(23, y, 3);
  });
  const pin = tile([0, 102, 64, 26], () => {
    rect(0, 0, 64, 26, '#f9fbfa', '#f6f1de', '#ced9dc');
    rect(0, 20, 64, 4, '#536b79');
  });
  coat(loop, [ring], 0.47, 0.34);
  coat(handle, [side, side, top, top, face, side], 'case');
  coat(spacer, [pin], 0, 0.62);
}
