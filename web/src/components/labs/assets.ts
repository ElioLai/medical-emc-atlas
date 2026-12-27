import { createSupportFinish } from './fixtureSurfaces';
import { createMetalPanel } from './metalPanel';
import { createWiring } from './wiring';
import { mapWood } from './wood';
import * as THREE from 'three';
import { LabMaterials, type CableFinish } from './materials';

type XYZ = [number, number, number];
interface TableSpec {
  size: XYZ;
  center: XYZ;
  legSize: XYZ;
  legY: number;
  legX: [number, number];
  legZ: [number, number];
  wood: 'wood' | 'esdWood' | 'chamberWood';
}

// Dimensions and local coordinates belong to the scene, never to a shared preset.
export class LabAssets {
  readonly materials = new LabMaterials();
  readonly wiring = createWiring();

  table(spec: TableSpec) {
    const group = new THREE.Group();
    const wood = this.materials.solid(spec.wood);
    const top = new THREE.Mesh(new THREE.BoxGeometry(...spec.size), wood);
    mapWood(top.geometry, false);
    top.position.set(...spec.center);
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);
    const geometry = new THREE.BoxGeometry(...spec.legSize);
    mapWood(geometry, true);
    for (const z of spec.legZ) {
      for (const x of spec.legX) {
        const leg = new THREE.Mesh(geometry, wood);
        leg.position.set(x, spec.legY, z);
        leg.castShadow = true;
        group.add(leg);
      }
    }
    return group;
  }

  private finishPlate?: ReturnType<typeof createMetalPanel>;

  plate(size: XYZ, pitch?: number) {
    this.finishPlate ??= createMetalPanel();
    return this.finishPlate(size, pitch);
  }

  ground(size: XYZ, pitch?: number) {
    const part = this.plate(size, pitch);
    part.userData.ground = true;
    part.receiveShadow = true;
    return part;
  }

  private finishSupport?: ReturnType<typeof createSupportFinish>;

  support(size: XYZ, center: XYZ) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(...size), this.materials.solid('insulation'));
    this.finishSupport ??= createSupportFinish();
    this.finishSupport(pad);
    pad.castShadow = pad.receiveShadow = true;
    pad.position.set(...center);
    return pad;
  }

  housing(kind: 'display' | 'cabinet', size: XYZ, center: XYZ, front: '+x' | '+z' = '+z') {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial());
    mesh.userData.focusBody = front;
    this.materials.finishBox(mesh, kind, front);
    mesh.position.set(...center);
    return mesh;
  }

  screen(size: [number, number], center: XYZ, front: '+x' | '+z' = '+z') {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...size), this.materials.screen(front));
    if (front === '+x') mesh.rotation.y = Math.PI / 2;
    mesh.position.set(...center);
    return mesh;
  }

  cable(path: THREE.Curve<THREE.Vector3>, segments: number, radius: number, surface: CableFinish) {
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(path, segments, radius, 8, false),
      this.materials.solid(surface)
    );
    this.wiring.cable(mesh, surface);
    return mesh;
  }
}
