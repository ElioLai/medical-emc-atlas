import * as THREE from 'three';

type Finish = 'display' | 'cabinet' | 'panel' | 'barrel' | 'grip' | 'clamp' | 'winding';

// A single texture atlas for the face, sides and caps of each stock BoxGeometry.
// Only UV coordinates change. No extra meshes, pick targets or draw calls.
export function finishBox(
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>,
  finish: Finish,
  front: '+x' | '+z' = '+z'
) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const circle = (x: number, y: number, radius: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  const vents = (y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = '#506578';
      ctx.fillRect(38, y + i * 10, 180, 5);
      ctx.fillStyle = '#fff';
      ctx.fillRect(38, y + i * 10 + 5, 180, 2);
    }
  };
  const light = finish === 'display' || finish === 'cabinet';
  for (let tile = 0; tile < 3; tile++) {
    ctx.save();
    ctx.translate(tile * 256, 0);
    const base = ctx.createLinearGradient(0, 0, 25, 256);
    base.addColorStop(0, light ? '#fbfdff' : '#486276');
    base.addColorStop(0.72, light ? '#e4edf4' : '#203749');
    base.addColorStop(1, light ? '#b8cbd9' : '#122335');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffffff66';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 248);
    if (finish === 'winding' || finish === 'grip') {
      if (finish === 'winding' && mesh.geometry.parameters.width > mesh.geometry.parameters.height) {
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
    } else if (tile === 1 && finish !== 'clamp') {
      vents(45, 9);
      ctx.fillStyle = '#18959e';
      ctx.fillRect(0, 185, 256, 12);
    } else if (tile === 0 && finish === 'display') {
      ctx.fillStyle = '#21394b';
      ctx.beginPath();
      ctx.roundRect(16, 16, 224, 202, 14);
      ctx.fill();
      for (let i = 0; i < 4; i++) circle(37 + 22 * i, 235, 6, '#587386');
      circle(213, 235, 12, '#164658');
      circle(213, 235, 8, '#43d8c5');
    } else if (tile === 0 && finish === 'cabinet') {
      ctx.fillStyle = '#117986';
      ctx.fillRect(0, 24, 256, 12);
      for (const y of [56, 106]) {
        ctx.strokeStyle = '#92aabd';
        ctx.strokeRect(14, y, 228, 44);
        ctx.fillStyle = '#526b7a';
        ctx.fillRect(88, y + 8, 80, 7);
      }
      vents(175, 6);
    } else if (tile === 0 && finish === 'panel') {
      for (const x of [65, 183]) {
        circle(x, 128, 39, '#0b1f2e');
        circle(x, 128, 30, '#cad7dc');
        circle(x, 128, 22, '#445767');
        circle(x, 128, 10, '#e8b157');
      }
      for (const x of [16, 240]) for (const y of [19, 237]) circle(x, y, 6, '#bfcbd2');
    } else if (finish === 'clamp' || finish === 'barrel') {
      ctx.fillStyle = '#20a6aa';
      ctx.fillRect(0, 98, 256, 46);
      ctx.fillStyle = '#afc4ce';
      for (const x of [25, 215]) ctx.fillRect(x, 0, 12, 256);
    }
    ctx.restore();
  }
  const uv = mesh.geometry.attributes.uv;
  for (const group of mesh.geometry.groups) {
    const face = group.materialIndex;
    const tile = face === (front === '+x' ? 0 : 4) ? 0 : face === 2 || face === 3 ? 2 : 1;
    const indices = new Set<number>();
    for (let i = group.start; i < group.start + group.count; i++) {
      indices.add(mesh.geometry.index!.getX(i));
    }
    for (const i of indices) uv.setX(i, (tile + 0.01 + uv.getX(i) * 0.98) / 3);
  }
  mesh.material.color.set(0xffffff);
  mesh.material.map = new THREE.CanvasTexture(canvas);
  mesh.material.map.colorSpace = THREE.SRGBColorSpace;
  mesh.material.roughness = light ? 0.42 : 0.5;
  mesh.castShadow = true;
}

// Axial shading on the existing cone and horn UVs keeps instancing intact.
export function finishTaper(material: THREE.MeshStandardMaterial, metal = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const shade = ctx.createLinearGradient(0, 0, 0, 128);
  shade.addColorStop(0, metal ? '#fff1c8' : '#f0faff');
  shade.addColorStop(0.06, metal ? '#bf8548' : '#dbf2ff');
  shade.addColorStop(0.12, '#ffffff');
  shade.addColorStop(1, metal ? '#836345' : '#53687f');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 16, 128);
  material.map = new THREE.CanvasTexture(canvas);
  material.map.colorSpace = THREE.SRGBColorSpace;
  material.flatShading = true;
  if (metal) material.metalness = 0.46;
}
