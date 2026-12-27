import * as THREE from 'three';
import { LabAssets } from './assets';
import { finishLanInstruments } from './lanInstruments';
import { lightLab } from './lighting';
import { createRoute, forward, returning, sample } from './pulseTrail';
import {
  applyComponentHighlight, createDimensionLine, tagComponent, type LabSceneBuilder,
} from './sceneTypes';

type XYZ = [number, number, number];
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const dataZ = -0.25;
const tapHeight = 0.116;
const sampleZ = -0.08;

function box(size: XYZ, at: XYZ, color = 0xd3e0ed) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size),
    new THREE.MeshStandardMaterial({ color, metalness: 0.24, roughness: 0.4 }));
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function ethernetPlug(parent: THREE.Group, x: number, y: number, sign: 1|-1, color: number) {
  const jack = new THREE.Group();
  jack.position.set(x,y,dataZ);
  jack.rotation.y = sign === 1 ? 0 : Math.PI;
  jack.add(box([0.014,0.063,0.072],[0.006,0,0],0x9aa9b7));
  jack.add(box([0.015,0.049,0.059],[0.009,0,0],0x142a38));
  jack.add(box([0.036,0.034,0.049],[0.024,0,0],0xb9ccda));
  jack.add(box([0.043,0.007,0.015],[0.033,0.021,0],0x8faabc));
  jack.add(box([0.039,0.037,0.039],[0.058,0,0],color));
  for (const t of [0.081,0.09]) jack.add(box([0.007,0.029,0.029],[t,0,0],color));
  parent.add(jack);
}

function coaxJack(parent: THREE.Group, x: number, y: number, z: number) {
  for (const [r,len,pos,color] of [[0.031,0.015,0.0075,0x152c3c],[0.023,0.045,0.035,0xd1dbe0],[0.018,0.028,0.07,0x213a4c]]) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,16),
      new THREE.MeshStandardMaterial({color,metalness:0.59,roughness:0.32}));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x,y,z+pos);
    parent.add(mesh);
  }
}

function lead(parent: THREE.Group, path: THREE.Vector3[], jacket: number, arrow: number, name: string) {
  const curve = new THREE.CatmullRomCurve3(path);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.012, 10, false),
    new THREE.MeshStandardMaterial({ color: jacket, roughness: 0.48 }));
  mesh.name = name;
  mesh.castShadow = true;
  parent.add(mesh);
  return createRoute(parent,curve.getSpacedPoints(52),arrow,0.039);
}

// One illustrative horizontal-RGP alternative for the four-pair AAN voltage
// method. Only the LAN link and RF branch are drawn. The mains bench is
// mounted separately so none of its power cables or rulers leak into this view.
export const buildCeLan: LabSceneBuilder = (scene) => {
  const assets = new LabAssets();
  const root = new THREE.Group();
  scene.add(root);
  const floor = assets.ground([4.16,0.035,2.72]);
  floor.position.set(0,-0.0175,0.23);
  root.add(floor);
  const aan = new THREE.Group();
  const pad = box([0.55,0.012,0.43],[0,0.006,dataZ]);
  assets.wiring.pad(pad);
  const bridge = box([0.46,0.208,0.34],[0,tapHeight,dataZ]);
  bridge.name = 'AAN';
  bridge.userData.focusBody = 'wide';
  aan.add(pad, bridge);
  ethernetPlug(aan,-0.23,tapHeight,-1,0x007bbb);
  ethernetPlug(aan,0.23,tapHeight,1,0xeb8411);
  coaxJack(aan,0,tapHeight,sampleZ);
  tagComponent(aan,'lan-aan');
  root.add(aan);

  const rx = new THREE.Group();
  const rack = box([0.69,0.24,0.47],[0.91,0.12,0.97]);
  const receiver = box([0.66,0.29,0.44],[0.91,0.385,0.97]);
  receiver.userData.focusBody = '+z';
  receiver.name = 'EMI receiver';
  rx.add(rack, receiver);
  coaxJack(rx,0.632,0.321,1.19);
  const pickup = lead(rx,[
    v(0,tapHeight,sampleZ+0.055), v(0,tapHeight,0.09), v(-0.08,0.069,0.64),
    v(0.07,0.045,1.14), v(0.42,0.145,1.43), v(0.6,0.26,1.40), v(0.632,0.321,1.30), v(0.632,0.321,1.25),
  ],0x007955,sample,'RF sample');
  tagComponent(rx,'lan-rx');
  root.add(rx);

  // Spacing is edge-to-edge. Both EUT variants end at x = -1.03.
  // The AAN occupies [-0.23, 0.23] and the local AE starts at 1.06.
  const ae = new THREE.Group();
  const partner = box([0.5,0.16,0.32],[1.31,0.08,dataZ]);
  partner.name = 'AE';
  partner.userData.focusBody = '+z';
  ae.add(partner);
  ethernetPlug(ae,1.06,0.08,-1,0xeb8411);
  tagComponent(ae,'lan-ae');
  root.add(ae);
  finishLanInstruments(bridge,partner,receiver,rack);

  const table = (x: number) => assets.table({
    size:[0.91,0.035,0.64], center:[x,0.3825,dataZ],
    legSize:[0.043,0.365,0.043], legY:0.1825,
    legX:[x-0.39,x+0.39],legZ:[dataZ-0.26,dataZ+0.26],wood:'wood',
  });
  const makeMount = (standing: boolean) => {
    const group = new THREE.Group();
    const eut = new THREE.Group();
    const h = standing ? 0.1 : 0.4;
    if (standing) {
      eut.add(assets.support([0.75,h,0.57],[-1.33,h/2,dataZ]));
      const body = assets.housing('cabinet',[0.60,0.88,0.42],[-1.33,0.54,dataZ]);
      body.name = 'floor EUT';
      eut.add(body,assets.housing('display',[0.52,0.32,0.26],[-1.33,1.14,dataZ]));
      eut.add(assets.screen([0.354,0.207],[-1.33,1.147,dataZ+0.132]));
      group.add(assets.support([0.68,h,0.47],[1.31,h/2,dataZ]));
    } else {
      const body = assets.housing('display',[0.56,0.36,0.29],[-1.31,0.58,dataZ]);
      body.name = 'tabletop EUT';
      eut.add(body,assets.screen([0.37,0.23],[-1.31,0.592,dataZ+0.147]));
      group.add(table(-1.31),table(1.31));
    }
    const y = standing ? 0.36 : 0.458;
    ethernetPlug(eut,-1.03,y,1,0x007bbb);
    const cable = lead(eut,[
      v(-0.97,y,dataZ), v(-0.912,y,dataZ), v(-0.78,standing ? y : 0.425,dataZ),
      v(-0.58,standing ? 0.32 : 0.406,dataZ), v(-0.43,0.158,dataZ),
      v(-0.34,tapHeight,dataZ), v(-0.29,tapHeight,dataZ),
    ],0x026ab9,forward,'EUT to AAN');
    tagComponent(eut,'lan-eut');
    const linkGroup = new THREE.Group();
    const link = lead(linkGroup,[
      v(1,h+0.08,dataZ), v(0.925,h+0.08,dataZ), v(0.772,h+0.032,dataZ),
      v(0.60,h+0.016,dataZ), v(0.43,standing ? 0.116 : 0.175,dataZ),
      v(0.34,tapHeight,dataZ), v(0.29,tapHeight,dataZ),
    ],0xdb7415,returning,'AE to AAN');
    tagComponent(linkGroup,'lan-ae');
    const ruler = createDimensionLine(v(-1.78,0,0.05),v(-1.78,h,0.05),
      standing ? '绝缘支撑 0.1 m' : '台面高 0.4 m',0x0b6e7f,v(-0.08,-0.1,0),0.44);
    group.add(eut,linkGroup,ruler);
    root.add(group);
    return { group,cable,link,ruler };
  };
  const desktop = makeMount(false);
  const standing = makeMount(true);
  const spans = new THREE.Group();
  spans.add(
    createDimensionLine(v(-1.03,0.04,0.14),v(-0.23,0.04,0.14),'EUT 至 AAN 0.8 m',0x0b6e7f,v(-0.12,-0.26,0.07),0.45),
    createDimensionLine(v(0.23,0.04,0.14),v(1.06,0.04,0.14),'AAN 至 AE ≥ 0.8 m',0x0b6e7f,v(0,0.96,0),0.45),
  );
  root.add(spans);
  const disposeLighting = lightLab(scene);
  let elapsed = 0;

  return {
    cameraDefaultPos: v(1.18,3.95,5.68),
    cameraDefaultTarget: v(-0.08,0.16,0.24),
    update(dt,state) {
      if (state.playing) elapsed += dt;
      const onFloor = state.eutMount === 'floor';
      const mount = onFloor ? standing : desktop;
      desktop.group.visible = !onFloor;
      standing.group.visible = onFloor;
      ae.position.y = onFloor ? 0.1 : 0.4;
      mount.ruler.visible = spans.visible = state.tier === 'l2';
      const phase = elapsed % 7.2;
      if (state.effects === false) {
        mount.link.hide();
        mount.cable.hide();
        pickup.hide();
      } else {
        mount.link.show(phase/2.15,0.6);
        mount.cable.show((phase-2.1)/2.45,0.75);
        pickup.show((phase-4.5)/2.7,0.74);
      }
      return {
        primaryLabel: '示意布置', primaryValue: onFloor ? '落地 · 绝缘支撑' : '台式 · 水平参考面',
        secondaryLabel: '网口取样方式', secondaryValue: 'AAN 电压法 · 150 kHz–30 MHz',
        diagramPhase: phase < 2.1 ? 'link' : phase < 4.5 ? 'noise' : 'sample',
        studyPhase: phase < 4.5 ? 'source' : 'sample',
      };
    },
    setHighlight(id) { applyComponentHighlight(root,id); },
    seek(seconds) { elapsed = seconds; },
    dispose() { disposeLighting(); scene.remove(root); },
  };
};
