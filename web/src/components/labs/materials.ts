import { createWoodTexture } from './wood';
import * as THREE from 'three';
import { createFinishTexture, mapBoxFaces, type Finish } from './finishes';
import { createEcgScreenTexture } from './sceneTypes';

const surfaces = {
  wood: { color: 0xfffaf3, roughness: 0.57 },
  esdWood: { color: 0xfffaf3, roughness: 0.57, metalness: 0.02 },
  chamberWood: { color: 0xfff6eb, roughness: 0.55, metalness: 0.02 },
  insulation: { color: 0xe5d3b3, roughness: 0.82 },
  instrumentCase: { color: 0x1e293b, roughness: 0.4, metalness: 0.25 },
  copperStrip: { color: 0xd97706, metalness: 0.78, roughness: 0.25 },
  copperPlate: { color: 0xd97706, metalness: 0.8, roughness: 0.22 },
  copperLoop: { color: 0xd97706, metalness: 0.85, roughness: 0.2 },
  coax: { color: 0x0b6e7f, roughness: 0.4 },
  signal: { color: 0x334155 },
  bundle: { color: 0x334155, roughness: 0.6 },
  fiber: { color: 0xf97316, roughness: 0.4 },
  bleeder: { color: 0x1e293b, roughness: 0.5 },
  floorBleeder: { color: 0x1e293b },
};

type Surface = keyof typeof surfaces;
export type CableFinish = 'coax' | 'signal' | 'bundle' | 'fiber' | 'bleeder' | 'floorBleeder';

// Scoped to one lab. The viewer disposes attached resources on scene teardown.
// Share texture data even when different devices need independent highlights.
export class LabMaterials {
  readonly screen = new THREE.MeshBasicMaterial({ map: createEcgScreenTexture(), toneMapped: false });
  private readonly solids = new Map<Surface, THREE.MeshStandardMaterial>();
  private readonly maps = new Map<string, THREE.CanvasTexture>();

  solid(name: Surface) {
    let material = this.solids.get(name);
    if (!material) {
      material = new THREE.MeshStandardMaterial(surfaces[name]);
      if (name === 'wood' || name === 'esdWood' || name === 'chamberWood') {
        material.map = createWoodTexture();
        material.userData.highlightStrength = 0.12;
      }
      this.solids.set(name, material);
    }
    return material;
  }

  finishBox(
    mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>,
    finish: Finish,
    front: '+x' | '+z' = '+z'
  ) {
    const { width, height } = mesh.geometry.parameters;
    const horizontal = finish === 'winding' && width > height;
    const key = horizontal ? 'winding-horizontal' : finish;
    let map = this.maps.get(key);
    if (!map) {
      map = createFinishTexture(finish, horizontal);
      this.maps.set(key, map);
    }
    const medical = finish === 'display' || finish === 'cabinet';
    mapBoxFaces(mesh.geometry, front, medical);
    mesh.material.color.set(0xffffff);
    mesh.material.map = map;
    mesh.material.roughness = medical ? 0.36 : 0.5;
    if (medical) {
      mesh.material.userData.highlightStrength = 0.12;
      mesh.material.bumpMap = map;
      mesh.material.bumpScale = 0.27;
    }
    mesh.castShadow = true;
  }
}
