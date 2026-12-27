import * as THREE from 'three';
import type { DifficultyTier } from '../../types/emc';

export type EutMount = 'tabletop' | 'floor';

export interface LabRuntimeState {
  modeId: string;
  tier: DifficultyTier;
  playing: boolean;
  effects?: boolean;
  eftRoute?: 'auto' | 'power' | 'signal';
  eftReplay?: number;
  polarization: 'H' | 'V';
  eutMount: EutMount;
  coilAxis: 'X' | 'Y' | 'Z';
}

export interface LabTelemetry {
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  diagramPhase?: string;
  studyPhase?: 'source' | 'return' | 'sample';
  eftReturning?: boolean;
}

export interface LabSceneController {
  cameraDefaultPos: THREE.Vector3;
  cameraDefaultTarget: THREE.Vector3;
  update: (dt: number, state: LabRuntimeState) => LabTelemetry;
  setHighlight: (componentId: string | null) => void;
  /** Move the illustrative clock only, after an explicit request to replay the demo. */
  seek?: (seconds:number)=>void;
  dispose: () => void;
}

export type LabSceneBuilder = (scene: THREE.Scene) => LabSceneController;

/** Tag a Three.js subtree so raycasting clicks resolve to a semantic component ID. */
export function tagComponent(obj: THREE.Object3D, componentId: string): void {
  obj.userData.componentId = componentId;
  obj.traverse((child) => {
    child.userData.componentId = componentId;
  });
}

/** Find semantic component ID by walking up from an intersected mesh. */
export function resolveComponentId(obj: THREE.Object3D | null): string | null {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (typeof cur.userData?.componentId === 'string') {
      return cur.userData.componentId;
    }
    cur = cur.parent;
  }
  return null;
}

interface LabelLayout {
  offsetY?: number;
  align?: 'start' | 'end';
  compactText?: string;
}

// A world anchor for screen-space text. The viewer projects it after rendering.
export function createLabLabel(
  text: string,
  options: LabelLayout & { bg?: string; fg?: string; border?: string } = {}
) {
  const anchor = new THREE.Object3D();
  anchor.userData.callout = { text, ...options };
  return anchor;
}

/** Create a 3D dimension ruler line with tick caps and a label anchored to its midpoint. */
export function createDimensionLine(
  start: THREE.Vector3,
  end: THREE.Vector3,
  label: string,
  color = 0x0b6e7f,
  labelOffset = new THREE.Vector3(0, 0.16, 0),
  labelScale = 0.9,
  layout?: LabelLayout
): THREE.Group {
  const group = new THREE.Group();
  const lineMat = new THREE.LineBasicMaterial({ color, depthTest: false });
  const mainGeo = new THREE.BufferGeometry().setFromPoints([start, end]);
  const mainLine = new THREE.Line(mainGeo, lineMat);
  mainLine.renderOrder = 8;
  group.add(mainLine);

  // Small sphere endpoints
  const dotGeo = new THREE.SphereGeometry(0.032 * Math.min(1, labelScale + 0.2), 10, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color, depthTest: false });
  for (const pt of [start, end]) {
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.copy(pt);
    dot.renderOrder = 9;
    group.add(dot);
  }

  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5).add(labelOffset);
  const anchor = createLabLabel(label, layout);
  anchor.position.copy(mid);
  anchor.userData.callout.midpoint = mid.clone().sub(labelOffset);
  group.add(anchor);
  return group;
}

/** Create an ECG monitor screen canvas texture for realistic medical EUTs. */
export function createEcgScreenTexture(portrait = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 200;
  const ctx = canvas.getContext('2d')!;

  // Narrow +X housings have legacy screen planes wider than the fascia.
  // Inset the artwork only, keeping the screen plane and hitbox unchanged.
  if (portrait) {
    ctx.translate(64, 0);
    ctx.scale(0.60, 1);
  }
  ctx.fillStyle = '#081a24';
  ctx.fillRect(0, 0, 320, 200);

  // Subtle grid
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 320; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 200);
    ctx.stroke();
  }
  for (let y = 0; y <= 200; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(320, y);
    ctx.stroke();
  }

  // Green ECG trace
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 10; x < 235; x++) {
    const phase = (x % 70) / 70;
    let y = 62;
    if (phase > 0.25 && phase < 0.32) y -= 8 * Math.sin(((phase - 0.25) / 0.07) * Math.PI);
    else if (phase >= 0.38 && phase < 0.42) y += 10;
    else if (phase >= 0.42 && phase < 0.47) y -= 36;
    else if (phase >= 0.47 && phase < 0.52) y += 14;
    else if (phase >= 0.62 && phase < 0.74) y -= 12 * Math.sin(((phase - 0.62) / 0.12) * Math.PI);
    if (x === 10) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Cyan SpO2 wave
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 10; x < 235; x++) {
    const y = 142 - 14 * Math.pow(Math.sin(x * 0.09), 2) - 4 * Math.sin(x * 0.18);
    if (x === 10) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Telemetry numbers
  ctx.fillStyle = '#34d399';
  ctx.font = '700 32px monospace';
  ctx.fillText('72', 252, 70);
  ctx.font = '500 13px sans-serif';
  ctx.fillText('HR bpm', 248, 90);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 30px monospace';
  ctx.fillText('98%', 246, 150);
  ctx.font = '500 13px sans-serif';
  ctx.fillText('SpO2', 252, 170);

  // Panel divisions and a soft glass reflection, baked once for both screens.
  ctx.fillStyle = '#85c6d82e';
  ctx.fillRect(239, 10, 1, 180);
  ctx.fillRect(8, 100, 304, 1);
  ctx.fillStyle = '#65dcc4';
  ctx.font = '600 11px sans-serif';
  ctx.fillText('ECG', 10, 18);
  ctx.fillStyle = '#62c6f4';
  ctx.fillText('SpO2', 10, 117);
  const reflection = ctx.createLinearGradient(0, 0, 230, 180);
  reflection.addColorStop(0, '#cfedff27');
  reflection.addColorStop(0.48, '#cde8ff0b');
  reflection.addColorStop(0.49, '#cde8ff00');
  ctx.fillStyle = reflection;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Recursively tint emissive highlight on meshes matching a componentId. */
export function applyComponentHighlight(
  root: THREE.Object3D,
  selectedId: string | null
): void {
  // A material may be shared across devices. Track its owner once per traversal.
  const owners = new Map<THREE.Material, string | undefined>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
      const id = obj.userData.componentId;
      if (owners.has(obj.material) && owners.get(obj.material) !== id) {
        const shared = obj.material;
        obj.material = shared.clone();
        obj.material.onBeforeCompile = shared.onBeforeCompile;
      }
      owners.set(obj.material, id);
      const isHit = selectedId !== null && obj.userData.componentId === selectedId;
      if (obj.userData.baseEmissive === undefined) {
        obj.userData.baseEmissive = obj.material.emissive.getHex();
        obj.userData.baseEmissiveIntensity = obj.material.emissiveIntensity;
      }
      if (isHit) {
        obj.material.emissive.setHex(0x00aebd);
        obj.material.emissiveIntensity = Math.min(0.42, (obj.material.userData.highlightStrength ?? 0.26) * 1.55);
      } else {
        obj.material.emissive.setHex(obj.userData.baseEmissive);
        obj.material.emissiveIntensity = obj.userData.baseEmissiveIntensity;
      }
    }
  });
}
