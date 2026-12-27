import { finishBox } from './finishes';
import * as THREE from 'three';
import {
  applyComponentHighlight,
  createDimensionLine,
  createEcgScreenTexture,
  createLabelSprite,
  tagComponent,
  type LabSceneBuilder,
  type LabTelemetry,
} from './sceneTypes';

/**
 * Magnetic Field Immunity Lab:
 * - Mode 1: PFMF Power Frequency Magnetic Field (GB/T 17626.8 Fig 3 Tabletop / Fig 4 Floor-standing, 1m x 1m coil rotating X/Y/Z)
 * - Mode 2: IEC 60601-1-2 Ed 4.1 Proximity Magnetic Fields (IEC 61000-4-39, 100mm loop @ 50±3mm scanning 80x80mm window)
 */
export const buildMagneticLab: LabSceneBuilder = (scene) => {
  const root = new THREE.Group();
  scene.add(root);

  root.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.12));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(3.0, 4.8, 3.6);
  keyLight.castShadow = true;
  root.add(keyLight);

  // 1. Non-Magnetic Aluminum/Copper GRP
  const grpGroup = new THREE.Group();
  const grpMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.02, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xd2dce6, metalness: 0.62, roughness: 0.28 })
  );
  grpMesh.position.y = -0.01;
  grpMesh.receiveShadow = true;
  grpGroup.add(grpMesh);
  const peBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.014, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  peBar.position.set(1.42, 0.007, -0.5);
  grpGroup.add(peBar);
  tagComponent(grpGroup, 'mag-grp');
  root.add(grpGroup);

  const ecgTex = createEcgScreenTexture();

  // 2A. Tabletop EUT on 0.8m wooden non-conductive table (GB/T 17626.8 Fig 3)
  const tabletopGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd6ad78, roughness: 0.74 });
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.035, 0.64), woodMat);
  tTop.position.y = 0.78;
  tabletopGroup.add(tTop);
  for (const [lx, lz] of [
    [-0.36, -0.26],
    [0.36, -0.26],
    [-0.36, 0.26],
    [0.36, 0.26],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.76, 0.045), woodMat);
    leg.position.set(lx, 0.38, lz);
    tabletopGroup.add(leg);
  }
  const ttBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.26, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  finishBox(ttBody, 'display');
  ttBody.position.y = 0.93;
  tabletopGroup.add(ttBody);
  const ttScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.16),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  ttScreen.position.set(0, 0.94, 0.122);
  tabletopGroup.add(ttScreen);
  tagComponent(tabletopGroup, 'mag-eut');
  root.add(tabletopGroup);

  // 2B. Floor-Standing EUT on 0.1m insulating support (GB/T 17626.8 Fig 4)
  const floorGroup = new THREE.Group();
  const fBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.1, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xe5d3b3, roughness: 0.82 })
  );
  fBase.position.y = 0.05;
  floorGroup.add(fBase);
  const fCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.84, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38 })
  );
  finishBox(fCabinet, 'cabinet');
  fCabinet.position.y = 0.52;
  floorGroup.add(fCabinet);
  const fHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.26, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34 })
  );
  finishBox(fHead, 'display');
  fHead.position.y = 1.07;
  floorGroup.add(fHead);
  const fScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.16),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  fScreen.position.set(0, 1.08, 0.122);
  floorGroup.add(fScreen);
  floorGroup.visible = false;
  tagComponent(floorGroup, 'mag-eut');
  root.add(floorGroup);

  // 3. 1m x 1m Square PFMF Induction Coil (pivots smoothly across X / Y / Z axes!)
  const coilPivot = new THREE.Group();
  coilPivot.position.set(0, 0.94, 0);
  root.add(coilPivot);

  const coilMat = new THREE.MeshStandardMaterial({
    color: 0x0b6e7f,
    metalness: 0.65,
    roughness: 0.28,
  });
  const barThick = 0.032;
  const sideLen = 1.05;
  const half = sideLen / 2;
  // Square frame lying in X-Y plane by default (magnetic field H points along Z)
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(sideLen, barThick, barThick), coilMat);
  topBar.position.y = half;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(sideLen, barThick, barThick), coilMat);
  botBar.position.y = -half;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, sideLen, barThick), coilMat);
  leftBar.position.x = -half;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, sideLen, barThick), coilMat);
  rightBar.position.x = half;
  for (const bar of [topBar, botBar, leftBar, rightBar]) {
    bar.material = coilMat.clone();
    finishBox(bar, 'winding');
  }
  coilPivot.add(topBar, botBar, leftBar, rightBar);

  // Animated magnetic flux rings passing perpendicular through the coil (along local Z)
  const fluxRings: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.008, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.55 })
    );
    coilPivot.add(r);
    fluxRings.push(r);
  }
  tagComponent(coilPivot, 'mag-coil');

  // 4. IEC 61000-4-39 Proximity Magnetic Loop (RL 100-3, dia 100mm + 50mm spacer + matching network)
  const loopGroup = new THREE.Group();
  const copperRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.01, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.2 })
  );
  loopGroup.add(copperRing);

  // 50 mm insulating spacer pin pointing toward EUT (-Z)
  const spacerPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.055, 10),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  spacerPin.rotation.x = Math.PI / 2;
  spacerPin.position.set(0, -0.065, -0.028);
  loopGroup.add(spacerPin);

  // Matching network handle box behind loop (+Z)
  const matchBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.07, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  matchBox.position.set(0, -0.09, 0.07);
  loopGroup.add(matchBox);

  // Glowing alternating magnetic field pulse halo
  const proxHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.009, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7 })
  );
  loopGroup.add(proxHalo);

  loopGroup.visible = false;
  tagComponent(loopGroup, 'mag-loop');
  root.add(loopGroup);

  // L2 Dimension Overlays
  const l2Group = new THREE.Group();
  const pfmfDim = createDimensionLine(
    new THREE.Vector3(-0.52, 1.52, 0),
    new THREE.Vector3(0.52, 1.52, 0),
    '感应线圈 1.0 m × 1.0 m',
    0x0b6e7f,
    new THREE.Vector3(0, 0.15, 0),
    0.44
  );
  const proxDim = createLabelSprite('测试距离 50 ± 3 mm · 窗口 ≤ 80×80 mm', {
    fg: '#9a5b08',
    border: '#d97706',
    scale: 0.42,
  });
  proxDim.position.set(0.32, 1.26, 0.22);
  proxDim.visible = false;
  l2Group.add(pfmfDim, proxDim);
  l2Group.visible = false;
  root.add(l2Group);

  // L3 Formula Overlay
  const l3Group = new THREE.Group();
  const formulaTag = createLabelSprite('法拉第感应 V = -dΦ/dt · 50 Hz 磁场可穿透普通铝壳', {
    fg: '#0369a1',
    border: '#0284c7',
    scale: 0.44,
  });
  formulaTag.position.set(0, 1.72, 0);
  l3Group.add(formulaTag);
  l3Group.visible = false;
  root.add(l3Group);

  const proxFreqs = [
    { label: '30 kHz (CW)', level: '8 A/m', dx: -0.1, dy: 0.04 },
    { label: '134.2 kHz (PM 2.1 kHz)', level: '65 A/m', dx: 0.0, dy: 0.0 },
    { label: '13.56 MHz (PM 50 kHz)', level: '7.5 A/m', dx: 0.1, dy: -0.04 },
  ];

  let elapsed = 0;

  return {
    cameraDefaultPos: new THREE.Vector3(1.55, 1.8, 2.35),
    cameraDefaultTarget: new THREE.Vector3(0, 0.85, 0),

    update(dt, state): LabTelemetry {
      if (state.playing) elapsed += dt;

      const isProx = state.modeId === 'prox-mag';
      const isFloor = state.eutMount === 'floor';

      tabletopGroup.visible = !isFloor;
      floorGroup.visible = isFloor;

      coilPivot.visible = !isProx;
      loopGroup.visible = isProx;

      l2Group.visible = state.tier === 'l2' || state.tier === 'l3';
      pfmfDim.visible = !isProx;
      proxDim.visible = isProx;
      l3Group.visible = state.tier === 'l3';

      // Adjust coil height & scale for tabletop vs floor-standing
      const targetY = isFloor ? 0.68 : 0.94;
      const targetScale = isFloor ? 1.24 : 1.0;
      coilPivot.position.y += (targetY - coilPivot.position.y) * Math.min(1, dt * 6);
      coilPivot.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 6));

      if (!isProx) {
        // Smoothly rotate PFMF coil to selected X / Y / Z field axis
        let targetRotX = 0;
        let targetRotY = 0;
        if (state.coilAxis === 'X') targetRotY = Math.PI / 2;
        else if (state.coilAxis === 'Y') targetRotX = Math.PI / 2;
        coilPivot.rotation.x += (targetRotX - coilPivot.rotation.x) * Math.min(1, dt * 6);
        coilPivot.rotation.y += (targetRotY - coilPivot.rotation.y) * Math.min(1, dt * 6);

        fluxRings.forEach((ring, i) => {
          const u = ((elapsed / 6 + i / fluxRings.length) % 1) * 2 - 1; // -1..+1
          ring.position.z = u * 0.52;
          (ring.material as THREE.MeshBasicMaterial).opacity = 0.46 * Math.cos(u * Math.PI / 2) ** 2;
        });

        return {
          primaryLabel: '磁场轴向 / 形态',
          primaryValue: `${state.coilAxis} 轴向 · ${isFloor ? '落地式（图 4）' : '台式（图 3）'}`,
          secondaryLabel: 'YY 9706.102 / Ed 4.1',
          secondaryValue: '3 A/m ↔ 30 A/m (50/60 Hz)',
        };
      } else {
        // Scan 3 Ed 4.1 proximity magnetic field frequencies across EUT front window
        const fIdx = Math.floor(elapsed / 2.6) % proxFreqs.length;
        const pf = proxFreqs[fIdx];
        const baseY = isFloor ? 1.06 : 0.94;
        const desired = new THREE.Vector3(pf.dx, baseY + pf.dy, 0.195);
        loopGroup.position.lerp(desired, Math.min(1, dt * 6));

        // One soft envelope per scan step instead of a rapidly flashing halo.
        const envelope = Math.sin(Math.PI * ((elapsed % 2.6) / 2.6)) ** 2;
        const pulse = 0.88 + 0.18 * envelope;
        proxHalo.scale.set(pulse, pulse, 1);
        (proxHalo.material as THREE.MeshBasicMaterial).opacity = 0.26 + 0.3 * envelope;

        return {
          primaryLabel: '当前扫描频点',
          primaryValue: `${pf.label} · ${pf.level}`,
          secondaryLabel: '测试距离 / 标准',
          secondaryValue: '50 ± 3 mm · IEC 61000-4-39',
        };
      }
    },

    setHighlight(componentId) {
      applyComponentHighlight(root, componentId);
    },

    dispose() {
      scene.remove(root);
      ecgTex.dispose();
    },
  };
};
