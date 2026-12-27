import * as THREE from 'three';
import { createLabLabel, type EutMount } from '../labs/sceneTypes';
import { partName, partList, pick, type Mode, type PartId } from './model';

// Local offsets on the moving assemblies, or world anchors on the fixed benches.
// These are label anchors only. No mesh, camera target or test dimension changes.
type Position = [number, number, number];
type Pin = [Position, number, number, Position?];
const locations: Record<PartId, Pin> = {
  eut: [[-1.5, 1.12, 0], -44, 0.21, [-1.5, 1.24, 0]],
  antenna: [[-0.27, 0, 0], -39, 0.8],
  mast: [[0, 0.4, 0], 42, 0.82],
  turntable: [[-1.5, 0.035, 0.82], 34, 0.26],
  table: [[-1.5, 0.73, 0.35], -14, 0.08],
  absorbers: [[0.1, 2.05, -2.5], -32, 0.53],
  'esd-gun': [[0, 0, 0], -88, 0.55],
  'esd-eut': [[-0.18, 0.97, 0], -43, 0.1, [-0.24, 0.97, 0.1]],
  'esd-hcp': [[-0.62, 0.81, 0.28], 30, 0.1],
  'esd-vcp': [[0.11, 1.07, -0.02], -54, 0.9, [0.16, 0.67, -0.02]],
  'esd-bleeder': [[0.84, 0.52, 0.45], 29, 0.88, [0.32, 0.24, 0.42]],
  'esd-grp': [[-0.86, 0.01, 0.68], 29, 0.23],
  'ce-eut': [[-0.65, 1.1, -0.28], -44, 0.18, [-0.65, 1.3, -0.28]],
  'ce-lisn': [[0.28, 0.22, -0.25], 34, 0.58],
  'ce-source': [[0.28, 0.38, -0.25], 34, 0.53],
  'ce-receiver': [[1.15, 0.86, 0.16], -40, 0.84],
  'ce-wall': [[0.1, 1.44, -0.82], -44, 0.48],
  'lan-eut': [[-1.03, 0.458, -0.25], -68, 0.015, [-1.03, 0.36, -0.25]],
  'lan-aan': [[0, 0.22, -0.25], -56, 0.49],
  'lan-ae': [[1.31, 0.56, -0.25], -46, 0.87, [1.31, 0.26, -0.25]],
  'lan-rx': [[0.91, 0.35, 1.19], 52, 0.82],
  'ci-eut': [[0.45, 0.38, 0], -43, 0.8, [0.45, 1.26, 0]],
  'ci-cdn': [[0, 0.17, 0], -43, 0.46],
  'ci-grp': [[0.78, 0.012, 0.75], 40, 0.78],
  'ci-generator': [[-1.15, 0.36, 0], -42, 0.15],
  'mag-coil': [[0, 0.5, 0], -45, 0.26],
  'mag-loop': [[0, 0, 0], -43, 0.79],
  'mag-eut': [[0, 0.93, 0], 42, 0.34, [0, 1.08, 0]],
  'mag-grp': [[0.75, 0.012, 0.5], 26, 0.8],
};
// Fan out callouts around the gun and coupling plates instead of covering the target.
const offsets: Partial<Record<PartId, number>> = {
  'lan-eut': 54,
  'lan-rx': 48,
  table: -89,
  'esd-eut': -104,
  'esd-vcp': 100,
  'esd-gun': -8,
  'esd-bleeder': 79,
  'esd-hcp': -63,
  'mag-loop': 74,
  'mag-eut': -68,
  'ci-cdn': -35,
  'ci-eut': 34,
  antenna: -20,
};
const moving = new Set<PartId>(['antenna', 'mast', 'esd-gun', 'ci-cdn', 'mag-coil', 'mag-loop']);
export function attachPins(scene: THREE.Scene, components: { id: string }[]) {
  const pins: { node: THREE.Object3D; id: PartId }[] = [];
  const groups = new Map<PartId, THREE.Object3D[]>();
  scene.traverse((node) => {
    const id = node.userData.componentId as PartId;
    if (moving.has(id) && node.parent?.userData.componentId !== id) {
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id)!.push(node);
    }
  });
  for (const { id: key } of components) {
    const id = key as PartId;
    if (!locations[id]) continue;
    const [at, offsetY, lane] = locations[id];
    const orange = id.endsWith('grp');
    const targets = groups.get(id) ?? [scene];
    for (const parent of id === 'antenna' ? targets : targets.slice(0, 1)) {
      const node = createLabLabel('', {
        offsetY,
        fg: orange ? '#a5480c' : '#12516b',
        border: orange ? '#d98748' : '#459abb',
      });
      node.position.set(...at);
      Object.assign(node.userData, {
        readerPart: id,
        studyPin: true,
        shortLabel: '',
        lane,
        offsetX: offsets[id] ?? 0,
      });
      node.visible = false;
      parent.add(node);
      pins.push({ id, node });
    }
  }
  return (mode: Mode | undefined, mount: EutMount, english: boolean) => {
    const visible = mode ? partList(mode, mount) : [];
    const t = pick(english);
    for (const { node, id } of pins) {
      node.visible = visible.includes(id);
      if (!mode || !node.visible) continue;
      const [desk, , , floor] = locations[id];
      node.position.set(...(floor && mount === 'floor' ? floor : desk));
      node.userData.callout.text = t(partName(id, mode));
      node.userData.shortLabel = t(partName(id, mode, true));
    }
  };
}
