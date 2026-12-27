import { applyCaseFinish } from './surfaceAtlas';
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
  private readonly displays = new Map<'+x' | '+z', THREE.MeshBasicMaterial>();

  screen(front: '+x' | '+z') {
    let material = this.displays.get(front);
    if (!material) {
      material = new THREE.MeshBasicMaterial({
        map: createEcgScreenTexture(front === '+x'), toneMapped: false, alphaTest: 0.5,
      });
      this.displays.set(front, material);
    }
    return material;
  }

  private readonly solids = new Map<Surface, THREE.MeshStandardMaterial>();
  private readonly maps = new Map<Finish, THREE.CanvasTexture>();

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
    let map = this.maps.get(finish);
    if (!map) {
      map = createFinishTexture(finish);
      this.maps.set(finish, map);
    }
    mapBoxFaces(mesh.geometry, front);
    mesh.material.color.set(0xffffff);
    mesh.material.map = map;
    applyCaseFinish(mesh.material);
    mesh.material.userData.highlightStrength = 0.12;
    mesh.material.bumpMap = map;
    mesh.material.bumpScale = 0.18;
    mesh.castShadow = true;
  }
}
