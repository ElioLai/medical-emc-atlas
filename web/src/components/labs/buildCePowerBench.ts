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

function createSpectrumCanvasTexture(kind: 'ce' | 'harmonics'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 180;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#091522';
  ctx.fillRect(0, 0, 320, 180);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 308; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, 152);
    ctx.stroke();
  }
  for (let y = 24; y < 156; y += 32) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(308, y);
    ctx.stroke();
  }

  if (kind === 'ce') {
    // CISPR 11 Class B QP Limit line (stepped red)
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 52);
    ctx.lineTo(120, 74);
    ctx.lineTo(220, 74);
    ctx.lineTo(220, 62);
    ctx.lineTo(308, 62);
    ctx.stroke();

    // Measured trace (cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 24; x <= 308; x += 4) {
      const t = (x - 24) / 284;
      const peak =
        Math.exp(-Math.pow((t - 0.16) / 0.03, 2)) * 46 +
        Math.exp(-Math.pow((t - 0.34) / 0.04, 2)) * 32 +
        Math.exp(-Math.pow((t - 0.68) / 0.08, 2)) * 28;
      const y = 136 - peak - Math.sin(x * 0.4) * 4;
      if (x === 24) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 12px monospace';
    ctx.fillText('CE 150 kHz - 30 MHz · CISPR 11 QP/AV', 26, 168);
  } else {
    // Harmonics odd-order bar chart
    const bars = [110, 14, 72, 10, 52, 8, 38, 6, 26, 6, 18];
    bars.forEach((h, i) => {
      const bx = 32 + i * 24;
      ctx.fillStyle = i === 0 ? '#34d399' : i % 2 === 0 ? '#38bdf8' : '#64748b';
      ctx.fillRect(bx, 150 - h, 14, h);
    });
    ctx.strokeStyle = '#fbbf24';
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(24, 62);
    ctx.lineTo(308, 128);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 12px monospace';
    ctx.fillText('GB 17625.1 Harmonics (H1-H11) & Pst', 26, 168);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shielded Room Conducted Emissions (CE + LISN + 0.4m VCP) & Power Quality (Harmonics/Flicker)
 * Scale: 1 unit = 1 meter
 */
export const buildCePowerBench: LabSceneBuilder = (scene) => {
  const root = new THREE.Group();
  scene.add(root);

  root.add(new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 1.08));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(3.5, 5.2, 4.2);
  keyLight.castShadow = true;
  root.add(keyLight);

  // 1. Metallic Shielded Floor (GRP) + 2m x 2m Vertical Reference Wall (VCP at z = -0.78)
  const wallGroup = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.62,
    roughness: 0.34,
  });
  const grp = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 2.6), metalMat);
  grp.position.set(0, -0.015, 0.25);
  grp.receiveShadow = true;
  wallGroup.add(grp);

  const vcpWall = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.2, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xb8c5d6, metalness: 0.58, roughness: 0.36 })
  );
  vcpWall.position.set(0, 1.1, -0.82);
  wallGroup.add(vcpWall);

  // Copper bonding seam along wall-floor junction
  const bondStrip = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.035, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.78, roughness: 0.25 })
  );
  bondStrip.position.set(0, 0.018, -0.78);
  wallGroup.add(bondStrip);

  tagComponent(wallGroup, 'ce-wall');
  root.add(wallGroup);

  const ecgTex = createEcgScreenTexture();

  // 2A. Tabletop Setup (0.8m wooden table, EUT 0.4m from VCP wall -> z = -0.3)
  const tabletopGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd6ad78, roughness: 0.74 });
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.8), woodMat);
  tabletop.position.set(-0.65, 0.78, -0.1);
  tabletopGroup.add(tabletop);
  for (const [lx, lz] of [
    [-1.28, -0.44],
    [-0.02, -0.44],
    [-1.28, 0.24],
    [-0.02, 0.24],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.055), woodMat);
    leg.position.set(lx, 0.38, lz);
    tabletopGroup.add(leg);
  }

  const desktopEut = new THREE.Group();
  desktopEut.position.set(-0.65, 0.8, -0.28);
  const eutBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  finishBox(eutBox, 'display');
  eutBox.position.y = 0.14;
  desktopEut.add(eutBox);
  const eutScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.18),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  eutScreen.position.set(0, 0.15, 0.132);
  desktopEut.add(eutScreen);
  tabletopGroup.add(desktopEut);
  tagComponent(tabletopGroup, 'ce-eut');
  root.add(tabletopGroup);

  // 2B. Floor-Standing Setup (0.1m insulating pallet + 1.15m medical workstation cabinet)
  const floorEutGroup = new THREE.Group();
  const insBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.1, 0.58),
    new THREE.MeshStandardMaterial({ color: 0xe5d3b3, roughness: 0.82 })
  );
  insBlock.position.set(-0.65, 0.05, -0.2);
  floorEutGroup.add(insBlock);

  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.92, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 })
  );
  finishBox(cabBody, 'cabinet');
  cabBody.position.set(-0.65, 0.56, -0.2);
  floorEutGroup.add(cabBody);

  const cabTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.3, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 })
  );
  finishBox(cabTop, 'display');
  cabTop.position.set(-0.65, 1.17, -0.2);
  floorEutGroup.add(cabTop);

  const cabScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.2),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  cabScreen.position.set(-0.65, 1.18, -0.078);
  floorEutGroup.add(cabScreen);

  floorEutGroup.visible = false;
  tagComponent(floorEutGroup, 'ce-eut');
  root.add(floorEutGroup);

  // 3. LISN / AMN (50 Ohm / 50 uH) bolted to GRP at x = +0.25 (0.8m from EUT center/edge)
  const lisnGroup = new THREE.Group();
  const lisnBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.24, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.3 })
  );
  lisnBody.position.set(0.28, 0.12, -0.25);
  lisnGroup.add(lisnBody);

  const lisnFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, roughness: 0.4 })
  );
  finishBox(lisnFront, 'panel');
  lisnFront.position.set(0.28, 0.12, -0.085);
  lisnGroup.add(lisnFront);

  // Copper bonding plate under LISN
  const lisnBond = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.012, 0.4),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.22 })
  );
  lisnBond.position.set(0.28, 0.006, -0.25);
  lisnGroup.add(lisnBond);

  tagComponent(lisnGroup, 'ce-lisn');
  root.add(lisnGroup);

  // 4. Clean AC Source (shown in Power Quality Harmonics/Flicker mode)
  const cleanSourceGroup = new THREE.Group();
  const acBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.42, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 })
  );
  acBox.position.set(0.28, 0.21, -0.25);
  cleanSourceGroup.add(acBox);
  const acAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.07, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x059669, emissiveIntensity: 0.35 })
  );
  acAccent.position.set(0.28, 0.33, -0.055);
  cleanSourceGroup.add(acAccent);
  cleanSourceGroup.visible = false;
  tagComponent(cleanSourceGroup, 'ce-source');
  root.add(cleanSourceGroup);

  // 5. EMI Receiver / Harmonic Power Analyzer on instrument rack at right (x = 1.15)
  const receiverGroup = new THREE.Group();
  const rackBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.65, 0.46),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
  );
  rackBase.position.set(1.15, 0.325, 0.15);
  receiverGroup.add(rackBase);

  const recBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.28, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.25 })
  );
  recBody.position.set(1.15, 0.79, 0.15);
  receiverGroup.add(recBody);

  const ceTex = createSpectrumCanvasTexture('ce');
  const harmTex = createSpectrumCanvasTexture('harmonics');
  const recScreenMat = new THREE.MeshBasicMaterial({ map: ceTex });
  const recScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), recScreenMat);
  recScreen.position.set(1.15, 0.79, 0.343);
  receiverGroup.add(recScreen);

  tagComponent(receiverGroup, 'ce-receiver');
  root.add(receiverGroup);

  // Power cord from EUT to LISN/Source + Coax from LISN to Receiver
  const powerCordLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.44, 0.86, -0.25),
      new THREE.Vector3(-0.15, 0.56, -0.22),
      new THREE.Vector3(-0.08, 0.42, -0.28),
      new THREE.Vector3(0.02, 0.34, -0.22),
      new THREE.Vector3(0.12, 0.14, -0.25),
    ]),
    new THREE.LineBasicMaterial({ color: 0x334155 })
  );
  root.add(powerCordLine);

  const coaxCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.46, 0.14, -0.22),
    new THREE.Vector3(0.75, 0.08, 0.02),
    new THREE.Vector3(0.92, 0.68, 0.12),
  ]);
  const coaxMesh = new THREE.Mesh(
    new THREE.TubeGeometry(coaxCurve, 24, 0.009, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, roughness: 0.4 })
  );
  root.add(coaxMesh);

  // Animated noise pulses traveling along EUT -> LISN -> Receiver
  const pulseGroup = new THREE.Group();
  const pulses: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    pulseGroup.add(m);
    pulses.push(m);
  }
  root.add(pulseGroup);

  // L2 Dimension Overlays
  const l2Group = new THREE.Group();
  const ceOnlyL2 = new THREE.Group();
  ceOnlyL2.add(
    createDimensionLine(
      new THREE.Vector3(-0.65, 0.96, -0.8),
      new THREE.Vector3(-0.65, 0.96, -0.4),
      '距金属墙 VCP 0.4 m',
      0x0b6e7f,
      new THREE.Vector3(-0.28, 0.18, 0),
      0.46
    )
  );
  ceOnlyL2.add(
    createDimensionLine(
      new THREE.Vector3(-0.55, 0.08, 0.36),
      new THREE.Vector3(0.28, 0.08, 0.36),
      '距 LISN 0.8 m',
      0x0b6e7f,
      new THREE.Vector3(0, 0.14, 0),
      0.46
    )
  );
  l2Group.add(ceOnlyL2);
  const tabletopHLabel = createDimensionLine(
    new THREE.Vector3(-1.42, 0, -0.1),
    new THREE.Vector3(-1.42, 0.8, -0.1),
    '台式桌高 0.8 m',
    0x0b6e7f,
    new THREE.Vector3(-0.18, 0, 0),
    0.44
  );
  const floorHLabel = createDimensionLine(
    new THREE.Vector3(-1.12, 0, -0.2),
    new THREE.Vector3(-1.12, 0.12, -0.2),
    '落地式绝缘垫 0.1 m',
    0x0b6e7f,
    new THREE.Vector3(-0.28, 0.18, 0),
    0.44
  );
  floorHLabel.visible = false;
  l2Group.add(tabletopHLabel, floorHLabel);
  l2Group.visible = false;
  root.add(l2Group);

  // L3 Common-mode parasitic loop overlay
  const l3Group = new THREE.Group();
  const cmLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.65, 0.95, -0.41),
    new THREE.Vector3(-0.65, 0.95, -0.79),
    new THREE.Vector3(-0.18, 0.04, -0.78),
    new THREE.Vector3(0.28, 0.06, -0.26),
  ]);
  const cmTube = new THREE.Mesh(
    new THREE.TubeGeometry(cmLoopCurve, 32, 0.008, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xea580c })
  );
  l3Group.add(cmTube);
  const cmLabel = createLabelSprite('共模噪声经 VCP/GRP 寄生电容闭合回流', {
    fg: '#c2410c',
    border: '#ea580c',
    scale: 0.46,
  });
  cmLabel.position.set(-0.2, 1.32, -0.72);
  l3Group.add(cmLabel);
  l3Group.visible = false;
  root.add(l3Group);

  let elapsed = 0;

  return {
    cameraDefaultPos: new THREE.Vector3(1.4, 2.05, 2.85),
    cameraDefaultTarget: new THREE.Vector3(0.05, 0.65, -0.15),

    update(dt, state): LabTelemetry {
      if (state.playing) elapsed += dt;

      const isPower = state.modeId === 'power';
      const isFloor = state.eutMount === 'floor';

      tabletopGroup.visible = !isFloor;
      floorEutGroup.visible = isFloor;
      tabletopHLabel.visible = !isFloor;
      floorHLabel.visible = isFloor;

      lisnGroup.visible = !isPower;
      cleanSourceGroup.visible = isPower;
      recScreenMat.map = isPower ? harmTex : ceTex;
      recScreenMat.needsUpdate = true;

      l2Group.visible = state.tier === 'l2' || state.tier === 'l3';
      ceOnlyL2.visible = !isPower;
      l3Group.visible = state.tier === 'l3' && !isPower;

      // Update noise flow path based on tabletop vs floor-standing
      const startPt = isFloor
        ? new THREE.Vector3(-0.38, 0.35, -0.22)
        : new THREE.Vector3(-0.44, 0.86, -0.25);
      const flowCurve = new THREE.CatmullRomCurve3([
        startPt,
        new THREE.Vector3(-0.1, isFloor ? 0.2 : 0.45, -0.24),
        new THREE.Vector3(0.28, 0.14, -0.24),
        new THREE.Vector3(0.75, 0.12, 0.02),
        new THREE.Vector3(0.95, 0.72, 0.14),
      ]);
      const colorHex = isPower ? 0x10b981 : 0x0ea5e9;
      pulses.forEach((p, i) => {
        const u = (elapsed * 0.45 + i / pulses.length) % 1;
        p.position.copy(flowCurve.getPoint(u));
        (p.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      });

      return {
        primaryLabel: '样品形态',
        primaryValue: isFloor ? '落地式（0.1 m 绝缘支撑）' : '台式（0.8 m 木桌 / 0.4 m 墙距）',
        secondaryLabel: isPower ? '谐波/闪烁标准' : 'CE 频段 / 耦合',
        secondaryValue: isPower ? 'GB 17625.1/.2 (≤16 A)' : '150 kHz–30 MHz · 50 Ω LISN',
      };
    },

    setHighlight(componentId) {
      applyComponentHighlight(root, componentId);
    },

    dispose() {
      scene.remove(root);
      ecgTex.dispose();
      ceTex.dispose();
      harmTex.dispose();
    },
  };
};
