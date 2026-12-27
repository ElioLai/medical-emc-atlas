import { finishBox, finishTaper } from './finishes';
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
 * 3 m Semi-Anechoic Chamber (RE Radiated Emissions & RS Radiated Immunity)
 * Scale: 1 unit = 1 meter
 * Turntable center at x = -1.5, Antenna reference point at x = +1.5 (exact 3.0 m distance).
 */
export const buildChamber3m: LabSceneBuilder = (scene) => {
  const root = new THREE.Group();
  scene.add(root);

  // Studio-grade clinical lighting
  const ambient = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 1.05);
  root.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(5, 8, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  root.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.45);
  fillLight.position.set(-5, 4, -4);
  root.add(fillLight);

  // 1. Metallic Ground Plane Floor (SAC reflective floor)
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xd8e0ea,
    metalness: 0.48,
    roughness: 0.36,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 5.2), floorMat);
  floor.position.set(0, -0.04, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const floorGrid = new THREE.GridHelper(7.4, 15, 0x94a3b8, 0xcbd5e1);
  floorGrid.position.set(0, 0.002, 0);
  root.add(floorGrid);

  // 2. Cutaway Semi-Anechoic Walls with Instanced Pyramidal Absorbers (Back + Left walls)
  const absorberGroup = new THREE.Group();
  const wallShellMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.35,
    roughness: 0.65,
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.6, 0.12), wallShellMat);
  backWall.position.set(0, 2.3, -2.6);
  absorberGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.6, 5.2), wallShellMat);
  leftWall.position.set(-3.8, 2.3, 0);
  absorberGroup.add(leftWall);

  // Instanced pyramidal RF absorbers (high performance, 1 draw call!)
  const coneGeo = new THREE.ConeGeometry(0.19, 0.42, 4);
  coneGeo.rotateY(Math.PI / 4);
  const coneMat = new THREE.MeshStandardMaterial({
    color: 0x26415e,
    roughness: 0.88,
    metalness: 0.05,
  });

  finishTaper(coneMat);
  const backCols = 22;
  const rows = 12;
  const leftCols = 14;
  const totalCones = backCols * rows + leftCols * rows;
  const instancedCones = new THREE.InstancedMesh(coneGeo, coneMat, totalCones);
  const dummy = new THREE.Object3D();
  let idx = 0;

  // Back wall cones pointing +Z
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < backCols; c++) {
      dummy.position.set(-3.45 + c * 0.33, 0.25 + r * 0.36, -2.35);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      instancedCones.setMatrixAt(idx++, dummy.matrix);
    }
  }
  // Left wall cones pointing +X
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < leftCols; c++) {
      dummy.position.set(-3.55, 0.25 + r * 0.36, -2.15 + c * 0.33);
      dummy.rotation.set(0, 0, -Math.PI / 2);
      dummy.updateMatrix();
      instancedCones.setMatrixAt(idx++, dummy.matrix);
    }
  }
  instancedCones.instanceMatrix.needsUpdate = true;
  absorberGroup.add(instancedCones);

  // Removable floor absorbers shown in RS mode (placed between antenna and turntable)
  const rsFloorAbsorberGroup = new THREE.Group();
  const floorConeGeo = new THREE.ConeGeometry(0.14, 0.28, 4);
  floorConeGeo.rotateY(Math.PI / 4);
  const floorCones = new THREE.InstancedMesh(floorConeGeo, coneMat.clone(), 20);
  let fIdx = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      dummy.position.set(-0.35 + c * 0.24, 0.14, -0.42 + r * 0.28);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      floorCones.setMatrixAt(fIdx++, dummy.matrix);
    }
  }
  floorCones.instanceMatrix.needsUpdate = true;
  rsFloorAbsorberGroup.add(floorCones);
  rsFloorAbsorberGroup.visible = false;
  absorberGroup.add(rsFloorAbsorberGroup);

  tagComponent(absorberGroup, 'absorbers');
  root.add(absorberGroup);

  // 3. Flush-mounted Turntable (centered at x = -1.5, z = 0)
  const turntableRoot = new THREE.Group();
  turntableRoot.position.set(-1.5, 0, 0);
  root.add(turntableRoot);

  const turntableDiskGroup = new THREE.Group();
  const ttDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.08, 0.025, 48),
    new THREE.MeshStandardMaterial({ color: 0xb8c5d6, metalness: 0.55, roughness: 0.3 })
  );
  ttDisk.position.y = 0.012;
  ttDisk.receiveShadow = true;
  turntableDiskGroup.add(ttDisk);

  const ttRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.09, 0.016, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, metalness: 0.4, roughness: 0.4 })
  );
  ttRing.rotation.x = Math.PI / 2;
  ttRing.position.y = 0.022;
  turntableDiskGroup.add(ttRing);

  // Orientation marker arrow on turntable
  const arrowMark = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.18, 3),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f })
  );
  arrowMark.rotation.z = -Math.PI / 2;
  arrowMark.position.set(0.92, 0.032, 0);
  turntableDiskGroup.add(arrowMark);

  tagComponent(turntableDiskGroup, 'turntable');
  turntableRoot.add(turntableDiskGroup);

  // 4. 0.8 m Non-Conductive Wooden Table (1.5 m x 1.5 m per YY 9706.102 Fig A.1)
  const tableGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xd9b382,
    roughness: 0.72,
    metalness: 0.02,
  });
  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.045, 1.42), woodMat);
  tabletop.position.y = 0.78;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  tableGroup.add(tabletop);

  const legGeo = new THREE.BoxGeometry(0.06, 0.76, 0.06);
  for (const [lx, lz] of [
    [-0.62, -0.62],
    [0.62, -0.62],
    [-0.62, 0.62],
    [0.62, 0.62],
  ]) {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.38, lz);
    leg.castShadow = true;
    tableGroup.add(leg);
  }
  tagComponent(tableGroup, 'table');
  turntableRoot.add(tableGroup);

  // 5. Medical Patient Monitor EUT + Fig A.1 Cable Bundle + Patient Simulator
  const eutGroup = new THREE.Group();
  eutGroup.position.set(0, 0.805, 0);

  const housingMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.08,
  });
  const monitorBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.24), housingMat);
  finishBox(monitorBody, 'display', '+x');
  monitorBody.position.set(0, 0.19, 0);
  monitorBody.castShadow = true;
  eutGroup.add(monitorBody);

  // Monitor base stand
  const monitorStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.03, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
  );
  monitorStand.position.set(0, 0.015, 0);
  eutGroup.add(monitorStand);

  // Crisp ECG screen facing +X (toward antenna)
  const ecgTex = createEcgScreenTexture();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.22),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  screenMesh.rotation.y = Math.PI / 2;
  screenMesh.position.set(0.212, 0.21, 0);
  eutGroup.add(screenMesh);

  // Top medical alarm light bar
  const alarmBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.025, 0.16),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.5,
    })
  );
  alarmBar.position.set(0.12, 0.37, 0);
  eutGroup.add(alarmBar);

  // Patient physiological simulator (0.1 m from table edge, Fig A.1)
  const simBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.08, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
  );
  simBox.position.set(0.05, 0.04, 0.52);
  eutGroup.add(simBox);

  // Low-inductance bundled patient cable (0.35 m folded bundle)
  const bundleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.08, 0.12),
    new THREE.Vector3(0.12, 0.025, 0.24),
    new THREE.Vector3(0.02, 0.025, 0.34),
    new THREE.Vector3(0.11, 0.025, 0.42),
    new THREE.Vector3(0.05, 0.04, 0.48),
  ]);
  const bundleMesh = new THREE.Mesh(
    new THREE.TubeGeometry(bundleCurve, 28, 0.011, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
  );
  eutGroup.add(bundleMesh);

  // Orange fiber-optic monitoring cable exiting rear
  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.1, 0.04),
    new THREE.Vector3(-0.52, 0.03, 0.1),
    new THREE.Vector3(-0.72, -0.35, 0.15),
    new THREE.Vector3(-0.85, -0.78, 0.2),
  ]);
  const fiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(fiberCurve, 24, 0.008, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
  );
  eutGroup.add(fiberMesh);

  tagComponent(eutGroup, 'eut');
  turntableRoot.add(eutGroup);

  // 6. Non-Conductive Antenna Mast (at x = +1.5, z = 0 -> 3.0 m from turntable)
  const mastGroup = new THREE.Group();
  mastGroup.position.set(1.5, 0, 0);
  const mastMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.45,
    metalness: 0.05,
  });
  const mastBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), mastMat);
  mastBase.position.y = 0.04;
  mastGroup.add(mastBase);

  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 4.35, 20), mastMat);
  mastPole.position.set(0.32, 2.2, 0);
  mastPole.castShadow = true;
  mastGroup.add(mastPole);

  const carriage = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, roughness: 0.4 })
  );
  carriage.position.set(0.32, 1.55, 0);
  mastGroup.add(carriage);

  tagComponent(mastGroup, 'mast');
  root.add(mastGroup);

  // 7. Broadband Biconical + Log-Periodic Antenna (moves with carriage height & flips H/V)
  const antennaHolder = new THREE.Group();
  antennaHolder.position.set(1.5, 1.55, 0);
  root.add(antennaHolder);

  const antennaBody = new THREE.Group();
  const boomMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.72,
    roughness: 0.28,
  });
  const elemMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.78,
    roughness: 0.22,
  });

  // Main boom extending from mast toward EUT (-X)
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 12), boomMat);
  boom.rotation.z = Math.PI / 2;
  boom.position.set(-0.08, 0, 0);
  antennaBody.add(boom);

  // Log-periodic dipole elements (tapering smaller toward front -X)
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const len = 0.22 + t * 0.74;
    const xPos = -0.45 + t * 0.52;
    const elem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 8), elemMat);
    elem.rotation.x = Math.PI / 2; // Horizontal polarization by default (elements along Z)
    elem.position.set(xPos, 0, 0);
    antennaBody.add(elem);
  }

  // Rear biconical bowtie wings
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 6, 1, true), elemMat);
    wing.material = elemMat.clone();
    wing.material.side = THREE.DoubleSide;
    wing.rotation.x = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    wing.position.set(0.16, 0, side * 0.24);
    antennaBody.add(wing);
  }

  tagComponent(antennaBody, 'antenna');
  antennaHolder.add(antennaBody);

  // 7B. Double-Ridged Horn Antenna (1–6 GHz · GB 4824—2025, fixed height, no 1–4 m scan!)
  const hornAntennaBody = new THREE.Group();
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xc28a3a,
    metalness: 0.78,
    roughness: 0.24,
    side: THREE.DoubleSide,
  });
  finishTaper(hornMat, true);
  const hornWaveguideMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.65,
    roughness: 0.35,
  });

  // Rear mounting boom to mast carriage
  const hornBoom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.42, 12),
    boomMat
  );
  hornBoom.rotation.z = Math.PI / 2;
  hornBoom.position.set(0.14, 0, 0);
  hornAntennaBody.add(hornBoom);

  // Rectangular waveguide feed chamber
  const feedBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.14), hornWaveguideMat);
  feedBox.position.set(-0.08, 0, 0);
  hornAntennaBody.add(feedBox);

  // Flared pyramidal open horn aperture facing -X (toward EUT)
  const hornFlare = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.09, 0.34, 4, 1, true),
    hornMat
  );
  hornFlare.rotation.z = Math.PI / 2; // Open wide mouth faces -X
  hornFlare.rotation.x = Math.PI / 4; // Square aperture aligned cleanly with Y/Z
  hornFlare.position.set(-0.33, 0, 0);
  hornAntennaBody.add(hornFlare);

  // Aperture rim frame
  const apertureRim = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.015, 0.34, 0.34)),
    new THREE.LineBasicMaterial({ color: 0xf59e0b })
  );
  apertureRim.position.set(-0.5, 0, 0);
  hornAntennaBody.add(apertureRim);

  // Dual internal ridges inside the horn (defining feature of Double-Ridged Horn!)
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.85,
    roughness: 0.2,
  });
  for (const side of [-1, 1]) {
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.07), ridgeMat);
    ridge.position.set(-0.33, side * 0.09, 0);
    ridge.rotation.z = side * 0.34;
    hornAntennaBody.add(ridge);
  }

  hornAntennaBody.visible = false;
  tagComponent(hornAntennaBody, 'antenna');
  antennaHolder.add(hornAntennaBody);

  // 8. Animated Wave Visualization:
  //    RE: Omnidirectional spherical water-ripple wave shells + metallic floor mirror reflection ripples!
  const reWavesGroup = new THREE.Group();
  const reDirectShells: THREE.Mesh[] = [];
  const reWaterRipples: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    // Upper/mid spherical wavefront shell expanding omnidirectionally from EUT
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    shell.position.set(-1.5, 1.05, 0);
    reWavesGroup.add(shell);
    reDirectShells.push(shell);

    // Crisp horizontal water-ripple contour ring expanding outward in 360°
    const ripple = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.014, 8, 56),
      new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.52,
      })
    );
    ripple.rotation.x = Math.PI / 2;
    ripple.position.set(-1.5, 1.05, 0);
    reWavesGroup.add(ripple);
    reWaterRipples.push(ripple);
  }

  // Ground-plane mirror reflection ripples (visible in RE 30 MHz–1 GHz bare metal floor; hidden in 1–6 GHz with absorbers!)
  const reReflectGroup = new THREE.Group();
  const floorReflectRipples: THREE.Mesh[] = [];
  const upwardReflectShells: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    // Expanding orange ripple across metallic ground plane
    const fRipple = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.015, 8, 56),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.5,
      })
    );
    fRipple.rotation.x = Math.PI / 2;
    fRipple.position.set(-1.5, 0.02, 0);
    reReflectGroup.add(fRipple);
    floorReflectRipples.push(fRipple);

    // Upward-propagating reflected wavefront dome rising from floor reflection zone toward scanning antenna
    const upShell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    upShell.position.set(-0.55, 0.02, 0);
    reReflectGroup.add(upShell);
    upwardReflectShells.push(upShell);
  }
  reWavesGroup.add(reReflectGroup);
  root.add(reWavesGroup);

  const rsWavesGroup = new THREE.Group();
  // 1.5 m x 1.5 m Uniform Field Area (UFA) translucent grid plane in front of EUT
  const ufaPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    })
  );
  ufaPlane.rotation.y = Math.PI / 2;
  ufaPlane.position.set(-0.92, 1.55, 0);
  rsWavesGroup.add(ufaPlane);

  const ufaBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.5, 1.5)),
    new THREE.LineBasicMaterial({ color: 0x0891b2 })
  );
  ufaBorder.rotation.y = Math.PI / 2;
  ufaBorder.position.copy(ufaPlane.position);
  rsWavesGroup.add(ufaBorder);

  const rsFronts: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const front = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.34, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    front.rotation.y = Math.PI / 2;
    rsWavesGroup.add(front);
    rsFronts.push(front);
  }
  rsWavesGroup.visible = false;
  root.add(rsWavesGroup);

  // 9. L2 Overlay: Standard Dimension Callout Lines
  const l2Group = new THREE.Group();
  l2Group.add(
    createDimensionLine(
      new THREE.Vector3(-1.5, 0.08, 1.28),
      new THREE.Vector3(1.5, 0.08, 1.28),
      '3.0 m 测量/照射距离',
      0x0b6e7f,
      new THREE.Vector3(0, 0.18, 0),
      0.78
    )
  );
  l2Group.add(
    createDimensionLine(
      new THREE.Vector3(-2.35, 0, 0.72),
      new THREE.Vector3(-2.35, 0.8, 0.72),
      '0.8 m 绝缘桌',
      0x0b6e7f,
      new THREE.Vector3(-0.42, 0, 0),
      0.75
    )
  );
  const reScanCallout = createDimensionLine(
    new THREE.Vector3(2.15, 1.0, 0),
    new THREE.Vector3(2.15, 4.0, 0),
    '1.0–4.0 m 扫高',
    0x0b6e7f,
    new THREE.Vector3(0.55, 0, 0),
    0.75
  );
  l2Group.add(reScanCallout);

  const rsUfaCallout = createLabelSprite('1.5 m × 1.5 m 均匀域 (UFA)', {
    fg: '#0e7490',
    border: '#0891b2',
    scale: 0.75,
  });
  rsUfaCallout.position.set(-0.92, 2.52, 0);
  rsUfaCallout.visible = false;
  l2Group.add(rsUfaCallout);

  l2Group.visible = false;
  root.add(l2Group);

  // 10. L3 Overlay: Direct Wave vs Ground-Reflected Wave Dual-Path Interference
  const l3Group = new THREE.Group();
  const directMat = new THREE.LineBasicMaterial({ color: 0x0284c7, depthTest: false });
  const reflectMat = new THREE.LineBasicMaterial({ color: 0xea580c, depthTest: false });
  const directGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1.3, 1.05, 0),
    new THREE.Vector3(1.2, 2.2, 0),
  ]);
  const reflectGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1.3, 1.05, 0),
    new THREE.Vector3(-0.3, 0.02, 0),
    new THREE.Vector3(1.2, 2.2, 0),
  ]);
  const directLine = new THREE.Line(directGeo, directMat);
  const reflectLine = new THREE.Line(reflectGeo, reflectMat);
  directLine.renderOrder = 9;
  reflectLine.renderOrder = 9;
  l3Group.add(directLine, reflectLine);

  const directLabel = createLabelSprite('直达波 (Direct)', {
    fg: '#0369a1',
    border: '#0284c7',
    scale: 0.72,
  });
  directLabel.position.set(-0.05, 1.95, 0);
  const reflectLabel = createLabelSprite('金属地板反射波 (双径干涉)', {
    fg: '#c2410c',
    border: '#ea580c',
    scale: 0.72,
  });
  reflectLabel.position.set(-0.15, 0.34, 0);
  l3Group.add(directLabel, reflectLabel);
  l3Group.visible = false;
  root.add(l3Group);

  // 5B. Floor-Standing Medical Ventilator Workstation on 0.1 m insulating pallet (Ed 4.1 Report p.46)
  const floorCabinetGroup = new THREE.Group();
  const floorIns = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.1, 0.68),
    new THREE.MeshStandardMaterial({ color: 0xe5d3b3, roughness: 0.82 })
  );
  floorIns.position.set(0, 0.05, 0);
  floorCabinetGroup.add(floorIns);

  const floorRack = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.96, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 })
  );
  finishBox(floorRack, 'cabinet', '+x');
  floorRack.position.set(0, 0.58, 0);
  floorRack.castShadow = true;
  floorCabinetGroup.add(floorRack);

  const floorHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.34, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 })
  );
  finishBox(floorHead, 'display', '+x');
  floorHead.position.set(0, 1.23, 0);
  floorCabinetGroup.add(floorHead);

  const floorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.22),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  floorScreen.rotation.y = Math.PI / 2;
  floorScreen.position.set(0.222, 1.24, 0);
  floorCabinetGroup.add(floorScreen);
  floorCabinetGroup.visible = false;
  tagComponent(floorCabinetGroup, 'eut');
  turntableRoot.add(floorCabinetGroup);

  const proxDistLabel = createLabelSprite('无线近场距离 0.3 m (最高 28 V/m)', {
    fg: '#b45309',
    border: '#d97706',
    scale: 0.72,
  });
  proxDistLabel.position.set(-0.78, 2.05, 0);
  proxDistLabel.visible = false;
  l2Group.add(proxDistLabel);

  const reHfLabel = createLabelSprite('1–6 GHz 喇叭天线 · 固定高度（不升降）+ 地面铺吸波块', {
    fg: '#b45309',
    border: '#d97706',
    scale: 0.72,
  });
  reHfLabel.position.set(0.35, 2.15, 0);
  reHfLabel.visible = false;
  l2Group.add(reHfLabel);

  // Animation clock state
  let elapsed = 0;

  return {
    cameraDefaultPos: new THREE.Vector3(3.8, 3.1, 5.1),
    cameraDefaultTarget: new THREE.Vector3(0, 1.15, 0),

    update(dt, state): LabTelemetry {
      if (state.playing) {
        elapsed += dt;
      }

      const isReHf = state.modeId === 're-hf';
      const isRS = state.modeId === 'rs';
      const isProx = state.modeId === 'prox';
      const isFloor = state.eutMount === 'floor';

      tableGroup.visible = !isFloor;
      eutGroup.visible = !isFloor;
      floorCabinetGroup.visible = isFloor;

      // Auto-swap between Biconilog (30 MHz–1 GHz) and Double-Ridged Horn Antenna (1–6 GHz)
      antennaBody.visible = !isReHf;
      hornAntennaBody.visible = isReHf;

      reWavesGroup.visible = !isRS && !isProx;
      // Floor reflection ripples ONLY occur in low-frequency RE when bare metal floor is exposed!
      reReflectGroup.visible = !isReHf && !isRS && !isProx;
      rsWavesGroup.visible = isRS || isProx;
      ufaPlane.visible = isRS;
      ufaBorder.visible = isRS;
      // Floor absorbers deployed in RS, Wireless Proximity, and RE 1–6 GHz (GB 4824-2025 free-space)!
      rsFloorAbsorberGroup.visible = isRS || isProx || isReHf;

      // Difficulty overlays
      l2Group.visible = state.tier === 'l2' || state.tier === 'l3';
      reScanCallout.visible = !isReHf && !isRS && !isProx;
      reHfLabel.visible = isReHf;
      rsUfaCallout.visible = isRS;
      proxDistLabel.visible = isProx;
      l3Group.visible = state.tier === 'l3' && !isReHf && !isRS && !isProx;

      // Slide antenna closer (0.3 m spacing) in Wireless Proximity mode vs 3.0 m in RE/RE-HF/RS!
      const targetAntX = isProx ? -0.58 : 1.5;
      antennaHolder.position.x += (targetAntX - antennaHolder.position.x) * Math.min(1, dt * 5);
      mastGroup.position.x += (targetAntX - mastGroup.position.x) * Math.min(1, dt * 5);

      // Polarization rotation around boom X-axis (applies to BOTH Biconilog and Horn!)
      const targetRotX = state.polarization === 'V' ? Math.PI / 2 : 0;
      antennaBody.rotation.x += (targetRotX - antennaBody.rotation.x) * Math.min(1, dt * 8);
      hornAntennaBody.rotation.x += (targetRotX - hornAntennaBody.rotation.x) * Math.min(1, dt * 8);

      let antennaHeight = 1.55;
      let turntableDeg = 0;
      const proxFreqList = ['385 MHz · 27 V/m', '930 MHz · 28 V/m', '2450 MHz · 28 V/m', '5785 MHz · 9 V/m'];

      if (!isRS && !isProx) {
        const eutY = isFloor ? 1.24 : 1.05;
        // RE Low Freq (30 MHz–1 GHz): 1.0m–4.0m height scan; RE High Freq (1–6 GHz Horn): fixed height aligned with EUT!
        antennaHeight = isReHf ? eutY : 2.5 - 1.5 * Math.cos(elapsed * 0.72);
        const angleRad = (elapsed * 0.45) % (Math.PI * 2);
        turntableRoot.rotation.y = angleRad;
        turntableDeg = Math.round(((angleRad * 180) / Math.PI) % 360);

        // Omnidirectional spherical water-ripple wavefronts expanding outward in 360° from EUT
        const waveSpeed = isReHf ? 0.85 : 0.55;
        reDirectShells.forEach((shell, i) => {
          const prog = (elapsed * waveSpeed + i / reDirectShells.length) % 1;
          const radius = 0.25 + prog * 3.35;
          shell.position.set(-1.5, eutY, 0);
          shell.scale.set(radius, radius, radius);
          const mat = shell.material as THREE.MeshBasicMaterial;
          mat.color.setHex(isReHf ? 0x06b6d4 : 0x0ea5e9);
          mat.opacity = Math.sin(prog * Math.PI) * 0.16;
        });

        reWaterRipples.forEach((ripple, i) => {
          const prog = (elapsed * waveSpeed + i / reWaterRipples.length) % 1;
          const radius = 0.25 + prog * 3.35;
          ripple.position.set(-1.5, eutY, 0);
          ripple.scale.set(radius, radius, 1);
          const mat = ripple.material as THREE.MeshBasicMaterial;
          mat.color.setHex(isReHf ? 0x0891b2 : 0x0284c7);
          mat.opacity = (1 - prog) * 0.58;
        });

        // Ground-plane mirror reflection ripples & upward reflected domes (low-freq 30 MHz–1 GHz only)
        if (!isReHf) {
          const xRefl = -1.5 + (2.7 * eutY) / (eutY + antennaHeight);
          floorReflectRipples.forEach((fRipple, i) => {
            const prog = (elapsed * 0.55 + i / floorReflectRipples.length + 0.28) % 1;
            const radius = 0.2 + prog * 2.9;
            fRipple.position.set(-1.5, 0.022, 0);
            fRipple.scale.set(radius, radius, 1);
            (fRipple.material as THREE.MeshBasicMaterial).opacity = (1 - prog) * 0.52;
          });

          upwardReflectShells.forEach((upShell, i) => {
            const prog = (elapsed * 0.55 + i / upwardReflectShells.length + 0.35) % 1;
            const radius = 0.22 + prog * 2.55;
            upShell.position.set(xRefl, 0.02, 0);
            upShell.scale.set(radius, radius, radius);
            (upShell.material as THREE.MeshBasicMaterial).opacity = Math.sin(prog * Math.PI) * 0.15;
          });

          // Update L3 dual-path interference rays dynamically with antenna height
          const h1 = eutY;
          const h2 = antennaHeight;
          const x1 = -1.3;
          const x2 = 1.2;
          const xReflRay = x1 + ((x2 - x1) * h1) / (h1 + h2);
          const dPos = directGeo.attributes.position as THREE.BufferAttribute;
          dPos.setXYZ(0, x1, h1, 0);
          dPos.setXYZ(1, x2, h2, 0);
          dPos.needsUpdate = true;

          const rPos = reflectGeo.attributes.position as THREE.BufferAttribute;
          rPos.setXYZ(0, x1, h1, 0);
          rPos.setXYZ(1, xReflRay, 0.02, 0);
          rPos.setXYZ(2, x2, h2, 0);
          rPos.needsUpdate = true;
          directLabel.position.set(0, (h1 + h2) / 2 + 0.22, 0);
        }
      } else {
        // RS or Wireless Proximity mode: step 0/90/180/270 deg
        antennaHeight = isProx ? (isFloor ? 1.22 : 1.05) : 1.55;
        const stepIdx = Math.floor(elapsed / 2.6) % 4;
        const targetRad = (stepIdx * Math.PI) / 2;
        turntableRoot.rotation.y += (targetRad - turntableRoot.rotation.y) * Math.min(1, dt * 5);
        turntableDeg = stepIdx * 90;

        const startX = isProx ? -0.95 : 1.05;
        const travel = isProx ? 0.35 : 2.15;
        rsFronts.forEach((front, i) => {
          const prog = (elapsed * (isProx ? 1.4 : 0.8) + i / 3) % 1;
          front.position.set(startX - prog * travel, antennaHeight, 0);
          const s = isProx ? 0.32 + prog * 0.55 : 0.55 + prog * 1.5;
          front.scale.set(s, s, s);
          const mat = front.material as THREE.MeshBasicMaterial;
          mat.color.setHex(isProx ? 0xef4444 : 0xf59e0b);
          mat.opacity = (1 - prog * 0.85) * 0.7;
        });
      }

      antennaHolder.position.y += (antennaHeight - antennaHolder.position.y) * Math.min(1, dt * 8);
      carriage.position.y = antennaHolder.position.y;

      if (isProx) {
        const pf = proxFreqList[Math.floor(elapsed / 2.6) % proxFreqList.length];
        return {
          primaryLabel: '近场照射面 / 形态',
          primaryValue: `${turntableDeg}° · ${isFloor ? '落地式' : '台式'}`,
          secondaryLabel: 'Ed 4.1 表 9 脉冲点',
          secondaryValue: `0.3 m · ${pf}`,
        };
      }

      if (isReHf) {
        return {
          primaryLabel: '1–6 GHz 转台 / 形态',
          primaryValue: `${turntableDeg}° · ${isFloor ? '落地式 0.1 m' : '台式 0.8 m'}`,
          secondaryLabel: '双脊喇叭天线（固定不升降）',
          secondaryValue: `${antennaHeight.toFixed(2)} m · ${state.polarization === 'H' ? '水平 H' : '垂直 V'}`,
        };
      }

      return {
        primaryLabel: isRS ? '照射面 / 形态' : '转台方位 / 形态',
        primaryValue: `${turntableDeg}° · ${isFloor ? '落地式 0.1 m' : '台式 0.8 m'}`,
        secondaryLabel: isRS ? 'UFA 均匀域中心' : '复合天线扫高 / 极化',
        secondaryValue: `${antennaHeight.toFixed(2)} m · ${state.polarization === 'H' ? '水平 H' : '垂直 V'}`,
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
