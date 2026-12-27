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
 * ESD Tabletop Test Bench strictly matching GB/T 17626.2-2018 (IEC 61000-4-2:2008) Fig. 4
 * Scale: 1 unit = 1 meter
 * - GRP: 2.8m x 2.0m (extends >= 0.5m beyond HCP on all sides)
 * - Wooden Table: 1.6m x 0.8m, height 0.8m
 * - HCP: 1.6m x 0.8m on tabletop
 * - Insulating sheet: 0.5mm (visualized slightly elevated for clarity)
 * - VCP: 0.5m x 0.5m at 0.1m from EUT
 * - Bleeder cables: 2 x 470 kOhm resistors near both ends
 */
export const buildEsdBench: LabSceneBuilder = (scene) => {
  const root = new THREE.Group();
  scene.add(root);

  const ambient = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.1);
  root.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(3.2, 5.0, 3.8);
  keyLight.castShadow = true;
  root.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.45);
  fillLight.position.set(-3.0, 3.0, -2.5);
  root.add(fillLight);

  // 1. GRP (Ground Reference Plane) >= 0.25mm Cu/Al extending >= 0.5m beyond HCP
  const grpGroup = new THREE.Group();
  const grpMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.018, 2.0),
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.65,
      roughness: 0.3,
    })
  );
  grpMesh.position.y = -0.009;
  grpMesh.receiveShadow = true;
  grpGroup.add(grpMesh);

  const grpBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.8, 0.02, 2.0)),
    new THREE.LineBasicMaterial({ color: 0x64748b })
  );
  grpGroup.add(grpBorder);

  // Green/yellow protective earth strap on right edge of GRP
  const peStrap = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.012, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  peStrap.position.set(1.42, 0.006, -0.6);
  grpGroup.add(peStrap);

  tagComponent(grpGroup, 'esd-grp');
  root.add(grpGroup);

  // 2. Non-Conductive Wooden Table (1.6 m x 0.8 m, height 0.8 m — Tabletop Fig 4 only)
  const woodTableGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xd6ad78,
    roughness: 0.74,
    metalness: 0.02,
  });
  const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.04, 0.82), woodMat);
  tableMesh.position.set(0, 0.78, 0);
  tableMesh.castShadow = true;
  woodTableGroup.add(tableMesh);

  const legGeo = new THREE.BoxGeometry(0.055, 0.76, 0.055);
  for (const [lx, lz] of [
    [-0.74, -0.34],
    [0.74, -0.34],
    [-0.74, 0.34],
    [0.74, 0.34],
  ]) {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.38, lz);
    woodTableGroup.add(leg);
  }
  root.add(woodTableGroup);

  // 3. HCP (Horizontal Coupling Plane, 1.6 m x 0.8 m brushed aluminum/copper)
  const hcpGroup = new THREE.Group();
  const hcpMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.008, 0.8),
    new THREE.MeshStandardMaterial({
      color: 0x93a8bf,
      metalness: 0.74,
      roughness: 0.24,
    })
  );
  hcpMesh.position.set(0, 0.805, 0);
  hcpGroup.add(hcpMesh);
  tagComponent(hcpGroup, 'esd-hcp');
  root.add(hcpGroup);

  // 4. 0.5 mm Insulating Support Sheet + Desktop Medical EUT (centered, >= 0.1m from HCP edges)
  const eutGroup = new THREE.Group();
  const insPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.006, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.82,
      roughness: 0.6,
    })
  );
  insPad.position.set(-0.18, 0.812, -0.02);
  eutGroup.add(insPad);

  const eutBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.25, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 })
  );
  finishBox(eutBody, 'display');
  eutBody.position.set(-0.18, 0.94, -0.02);
  eutBody.castShadow = true;
  eutGroup.add(eutBody);

  // Metal bezel frame around front screen (Contact discharge point!)
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.19, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.25 })
  );
  bezel.position.set(-0.18, 0.95, 0.089);
  eutGroup.add(bezel);

  const ecgTex = createEcgScreenTexture();
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.25, 0.16),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  screen.position.set(-0.18, 0.95, 0.098);
  eutGroup.add(screen);

  // Plastic front buttons (Air discharge point!)
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12),
      new THREE.MeshStandardMaterial({ color: 0x0b6e7f, roughness: 0.4 })
    );
    btn.rotation.x = Math.PI / 2;
    btn.position.set(-0.26 + i * 0.04, 0.84, 0.094);
    eutGroup.add(btn);
  }

  tagComponent(eutGroup, 'esd-eut');
  root.add(eutGroup);

  // 5. VCP (Vertical Coupling Plane, 0.5 m x 0.5 m placed 0.1 m from EUT)
  const vcpGroup = new THREE.Group();
  const vcpPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.5, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x8ea7c4,
      metalness: 0.78,
      roughness: 0.22,
    })
  );
  vcpPlate.position.set(0.11, 1.07, -0.02);
  vcpGroup.add(vcpPlate);

  // Insulating stand holding VCP upright
  const vcpBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.018, 0.52),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
  );
  vcpBase.position.set(0.11, 0.818, -0.02);
  vcpGroup.add(vcpBase);

  tagComponent(vcpGroup, 'esd-vcp');
  root.add(vcpGroup);

  // 6. Two 2 x 470 kOhm Bleeder Resistor Cables (HCP -> GRP & VCP -> GRP)
  const bleederGroup = new THREE.Group();
  const buildBleederCable = (pts: THREE.Vector3[]) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.006, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    bleederGroup.add(wire);

    // Two 470 kOhm resistor cylinders positioned near each end
    const resMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
    for (const u of [0.14, 0.86]) {
      const pos = curve.getPoint(u);
      const tangent = curve.getTangent(u);
      const res = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.075, 12), resMat);
      res.position.copy(pos);
      res.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent.normalize());
      bleederGroup.add(res);
    }
  };

  // HCP bleeder cable (front-right corner down to GRP)
  buildBleederCable([
    new THREE.Vector3(0.76, 0.805, 0.36),
    new THREE.Vector3(0.84, 0.52, 0.45),
    new THREE.Vector3(0.92, 0.22, 0.52),
    new THREE.Vector3(1.0, 0.01, 0.58),
  ]);
  // VCP bleeder cable (VCP rear edge down to GRP)
  buildBleederCable([
    new THREE.Vector3(0.12, 0.84, 0.23),
    new THREE.Vector3(0.28, 0.55, 0.44),
    new THREE.Vector3(0.45, 0.24, 0.56),
    new THREE.Vector3(0.58, 0.01, 0.64),
  ]);

  tagComponent(bleederGroup, 'esd-bleeder');
  root.add(bleederGroup);

  // 7. Procedural ESD Simulator Gun + Interchangeable Contact/Air Tip + 2m Return Cable
  const gunGroup = new THREE.Group();
  const gunBodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.15,
  });
  const gunAccentMat = new THREE.MeshStandardMaterial({
    color: 0x0b6e7f,
    roughness: 0.35,
  });

  // Barrel along -Z so gun points cleanly toward -Z by default
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.075, 0.24), gunBodyMat);
  finishBox(barrel, 'barrel');
  barrel.position.set(0, 0, 0.12);
  gunGroup.add(barrel);

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.14, 0.06), gunAccentMat);
  finishBox(grip, 'grip');
  grip.position.set(0, -0.09, 0.17);
  grip.rotation.x = 0.24;
  gunGroup.add(grip);

  // Sharp contact discharge tip
  const contactTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.011, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 })
  );
  contactTip.rotation.x = -Math.PI / 2;
  contactTip.position.set(0, 0, -0.03);
  gunGroup.add(contactTip);

  // Rounded φ8 mm air discharge tip
  const airTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.017, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.18 })
  );
  airTip.position.set(0, 0, -0.025);
  airTip.visible = false;
  gunGroup.add(airTip);

  tagComponent(gunGroup, 'esd-gun');
  root.add(gunGroup);

  // Electric discharge spark burst sphere
  const sparkMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.042, 0),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    })
  );
  root.add(sparkMesh);

  // Dynamic 2m ground return cable from gun grip down to GRP
  const returnLineGeo = new THREE.BufferGeometry();
  const returnPts = new Float32Array(12 * 3);
  returnLineGeo.setAttribute('position', new THREE.BufferAttribute(returnPts, 3));
  const returnCable = new THREE.Line(
    returnLineGeo,
    new THREE.LineBasicMaterial({ color: 0x0284c7 })
  );
  root.add(returnCable);

  // 8. L2 Dimension Callout Lines (compact scale matched to close bench camera)
  const l2Group = new THREE.Group();
  const esdTableL2Group = new THREE.Group();
  esdTableL2Group.add(
    createDimensionLine(
      new THREE.Vector3(-0.92, 0, 0.42),
      new THREE.Vector3(-0.92, 0.8, 0.42),
      '桌高 0.8±0.08 m',
      0x0b6e7f,
      new THREE.Vector3(-0.18, 0.06, 0),
      0.42
    )
  );
  esdTableL2Group.add(
    createDimensionLine(
      new THREE.Vector3(-0.8, 0.82, -0.48),
      new THREE.Vector3(0.8, 0.82, -0.48),
      'HCP 1.6 m × 0.8 m',
      0x0b6e7f,
      new THREE.Vector3(0, 0.14, 0),
      0.44
    )
  );
  esdTableL2Group.add(
    createDimensionLine(
      new THREE.Vector3(0.0, 1.34, -0.02),
      new THREE.Vector3(0.11, 1.34, -0.02),
      'VCP 间距 0.1 m',
      0x0b6e7f,
      new THREE.Vector3(0.16, 0.14, 0),
      0.42
    )
  );
  l2Group.add(esdTableL2Group);
  const resTag = createLabelSprite('2 × 470 kΩ 泄放电阻', {
    fg: '#9a5b08',
    border: '#d97706',
    scale: 0.42,
  });
  resTag.position.set(1.06, 0.68, 0.25);
  l2Group.add(resTag);
  l2Group.visible = false;
  root.add(l2Group);

  // 9. L3 Physics Overlay: High-frequency ESD current return loop particles
  const l3Group = new THREE.Group();
  const loopLabel = createLabelSprite('ESD 瞬态高频闭合回流 (0.8 ns)', {
    fg: '#0369a1',
    border: '#0284c7',
    scale: 0.42,
  });
  loopLabel.position.set(-0.46, 0.56, 0.62);
  l3Group.add(loopLabel);

  const pulseParticles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    l3Group.add(p);
    pulseParticles.push(p);
  }
  l3Group.visible = false;
  root.add(l3Group);

  // 4B. Floor-Standing Medical Cabinet + 0.1m Insulating Support + Floor VCP Stand (GB/T 17626.2 Fig 5!)
  const floorEsdGroup = new THREE.Group();
  const flInsPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.1, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xe5d3b3, roughness: 0.82 })
  );
  flInsPad.position.set(-0.24, 0.05, -0.02);
  floorEsdGroup.add(flInsPad);

  const flCab = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.88, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 })
  );
  finishBox(flCab, 'cabinet');
  flCab.position.set(-0.24, 0.54, -0.02);
  flCab.castShadow = true;
  floorEsdGroup.add(flCab);

  const flHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.26, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34 })
  );
  finishBox(flHead, 'display');
  flHead.position.set(-0.24, 1.11, -0.02);
  floorEsdGroup.add(flHead);

  const flScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.16),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  flScreen.position.set(-0.24, 1.12, 0.102);
  floorEsdGroup.add(flScreen);

  // Floor VCP stand (0.5m x 0.5m VCP at 0.1m beside cabinet on insulating pedestal)
  const flVcpStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.42, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
  );
  flVcpStand.position.set(0.16, 0.21, -0.02);
  floorEsdGroup.add(flVcpStand);
  const flVcpPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.5, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x8ea7c4, metalness: 0.78, roughness: 0.22 })
  );
  flVcpPlate.position.set(0.16, 0.67, -0.02);
  floorEsdGroup.add(flVcpPlate);

  // Floor VCP 2x470k bleeder wire to GRP
  const flBleedCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.16, 0.43, 0.23),
    new THREE.Vector3(0.32, 0.24, 0.42),
    new THREE.Vector3(0.5, 0.01, 0.58),
  ]);
  floorEsdGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(flBleedCurve, 20, 0.006, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    )
  );
  const flResMat = new THREE.MeshStandardMaterial({ color: 0xd97706 });
  for (const u of [0.16, 0.84]) {
    const res = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.07, 10), flResMat);
    res.position.copy(flBleedCurve.getPoint(u));
    floorEsdGroup.add(res);
  }
  floorEsdGroup.visible = false;
  tagComponent(floorEsdGroup, 'esd-eut');
  root.add(floorEsdGroup);

  const floorInsTag = createLabelSprite('落地式绝缘支座 0.05–0.15 m (图 5 · 无 HCP)', {
    fg: '#0b6e7f',
    border: '#0b6e7f',
    scale: 0.42,
  });
  floorInsTag.position.set(-0.24, 1.48, 0);
  floorInsTag.visible = false;
  l2Group.add(floorInsTag);

  // Contact & Air canonical target points (Tabletop Fig 4 vs Floor-standing Fig 5)
  const contactTargetsTable = [
    { label: 'EUT 金属边框（台式直接接触）', pos: new THREE.Vector3(-0.18, 0.96, 0.14), spark: new THREE.Vector3(-0.18, 0.96, 0.1) },
    { label: 'HCP 前沿 0.1 m（水平间接）', pos: new THREE.Vector3(-0.18, 0.85, 0.36), spark: new THREE.Vector3(-0.18, 0.82, 0.31) },
    { label: 'VCP 垂直边缘（垂直间接）', pos: new THREE.Vector3(0.11, 1.07, 0.28), spark: new THREE.Vector3(0.11, 1.07, 0.23) },
  ];
  const airTargetsTable = [
    { label: '按键缝隙（台式空气拉弧）', pos: new THREE.Vector3(-0.22, 0.85, 0.155), spark: new THREE.Vector3(-0.22, 0.85, 0.105) },
    { label: '显示屏绝缘边框（空气拉弧）', pos: new THREE.Vector3(-0.08, 0.99, 0.155), spark: new THREE.Vector3(-0.08, 0.99, 0.105) },
  ];
  const contactTargetsFloor = [
    { label: '立式机柜金属前板（图 5 直接接触）', pos: new THREE.Vector3(-0.24, 0.72, 0.25), spark: new THREE.Vector3(-0.24, 0.72, 0.2) },
    { label: '落地式 VCP 边缘（图 5 垂直间接）', pos: new THREE.Vector3(0.16, 0.67, 0.28), spark: new THREE.Vector3(0.16, 0.67, 0.23) },
  ];
  const airTargetsFloor = [
    { label: '立式机头显示屏边框（图 5 空气拉弧）', pos: new THREE.Vector3(-0.24, 1.12, 0.16), spark: new THREE.Vector3(-0.24, 1.12, 0.11) },
    { label: '立式机柜散热缝隙（图 5 空气拉弧）', pos: new THREE.Vector3(-0.14, 0.56, 0.25), spark: new THREE.Vector3(-0.14, 0.56, 0.2) },
  ];

  let elapsed = 0;
  const grpAnchor = new THREE.Vector3(-0.55, 0.015, 0.72);

  return {
    cameraDefaultPos: new THREE.Vector3(1.55, 1.75, 2.25),
    cameraDefaultTarget: new THREE.Vector3(0.0, 0.78, 0.05),

    update(dt, state): LabTelemetry {
      if (state.playing) {
        elapsed += dt;
      }

      const isAir = state.modeId === 'air';
      const isFloor = state.eutMount === 'floor';

      woodTableGroup.visible = !isFloor;
      hcpGroup.visible = !isFloor;
      eutGroup.visible = !isFloor;
      vcpGroup.visible = !isFloor;
      bleederGroup.visible = !isFloor;
      floorEsdGroup.visible = isFloor;

      contactTip.visible = !isAir;
      airTip.visible = isAir;

      l2Group.visible = state.tier === 'l2' || state.tier === 'l3';
      esdTableL2Group.visible = !isFloor;
      floorInsTag.visible = isFloor;
      l3Group.visible = state.tier === 'l3';

      const targets = isFloor
        ? isAir
          ? airTargetsFloor
          : contactTargetsFloor
        : isAir
        ? airTargetsTable
        : contactTargetsTable;
      const cycleSec = 2.8;
      const idx = Math.floor(elapsed / cycleSec) % targets.length;
      const localT = (elapsed % cycleSec) / cycleSec;
      const target = targets[idx];

      // Smooth gun approach & pulse trigger
      const approach = Math.sin(Math.min(1, localT * 1.4) * Math.PI);
      const desiredPos = target.pos.clone().add(new THREE.Vector3(0, 0, (1 - approach) * 0.12));
      gunGroup.position.lerp(desiredPos, Math.min(1, dt * 7));

      // Spark flashes near peak approach
      const sparkMat = sparkMesh.material as THREE.MeshBasicMaterial;
      if (localT > 0.3 && localT < 0.56) {
        sparkMesh.position.copy(target.spark);
        sparkMat.opacity = 0.92 * Math.sin(((localT - 0.3) / 0.26) * Math.PI);
        sparkMat.color.setHex(isAir ? 0x60a5fa : 0x38bdf8);
        sparkMesh.rotation.y += dt * 16;
        const s = 0.8 + Math.random() * 0.65;
        sparkMesh.scale.set(s, s, s);
      } else {
        sparkMat.opacity = 0;
      }

      // Update 2m return cable curve from gun grip to GRP clamp
      const gripWorld = gunGroup.position.clone().add(new THREE.Vector3(0, -0.14, 0.17));
      const cableCurve = new THREE.CatmullRomCurve3([
        gripWorld,
        new THREE.Vector3(gripWorld.x - 0.18, 0.45, gripWorld.z + 0.28),
        new THREE.Vector3(-0.42, 0.12, 0.66),
        grpAnchor,
      ]);
      const sampled = cableCurve.getPoints(11);
      const attr = returnLineGeo.attributes.position as THREE.BufferAttribute;
      sampled.forEach((pt, i) => attr.setXYZ(i, pt.x, pt.y, pt.z));
      attr.needsUpdate = true;

      // Animate L3 current return loop particles
      if (l3Group.visible) {
        const loopCurve = new THREE.CatmullRomCurve3([
          target.spark,
          new THREE.Vector3(target.spark.x, isFloor ? 0.15 : 0.81, target.spark.z),
          new THREE.Vector3(target.spark.x, 0.02, target.spark.z),
          grpAnchor,
          new THREE.Vector3(gripWorld.x - 0.18, 0.45, gripWorld.z + 0.28),
          gripWorld,
        ]);
        pulseParticles.forEach((p, i) => {
          const u = (elapsed * 0.55 + i / pulseParticles.length) % 1;
          p.position.copy(loopCurve.getPoint(u));
        });
      }

      return {
        primaryLabel: isFloor ? '落地式图 5 放电点' : '台式图 4 放电点',
        primaryValue: target.label,
        secondaryLabel: 'YY 9706.102 / Ed 4.1',
        secondaryValue: isAir ? '±8 kV / ±15 kV 空气' : '±6 kV / ±8 kV 接触',
      };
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
