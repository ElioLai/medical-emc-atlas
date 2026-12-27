import { createRoute, forward, returning } from './pulseTrail';
import { lightLab } from './lighting';
import { finishChamberFixtures } from './fixtureSurfaces';
import { createAntennaFinish } from './instrumentAtlas';
import { LabAssets } from './assets';
import { absorberMaterial, finishTurntable, shadeWalls, tintFoam } from './chamberSurfaces';
import * as THREE from 'three';
import {
  applyComponentHighlight,
  createDimensionLine,
  createLabLabel,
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
  const assets = new LabAssets();
  const root = new THREE.Group();
  scene.add(root);

  // 1. Metallic Ground Plane Floor (SAC reflective floor)
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xd8e0ea,
    metalness: 0.48,
    roughness: 0.36,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 5.2), floorMat);
  assets.wiring.plane(floor);
  floor.position.set(0, -0.04, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const floorGrid = new THREE.GridHelper(7.4, 15, 0xc3d2e4, 0xe0ecfc);
  floorGrid.position.set(0, 0.002, 0);
  root.add(floorGrid);

  // 2. Cutaway Semi-Anechoic Walls with Instanced Pyramidal Absorbers (Back + Left walls)
  const absorberGroup = new THREE.Group();
  const wallShellMat = new THREE.MeshStandardMaterial();

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.6, 0.12), wallShellMat);
  backWall.position.set(0, 2.3, -2.6);
  absorberGroup.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.6, 5.2), wallShellMat);
  leftWall.position.set(-3.8, 2.3, 0);
  absorberGroup.add(leftWall);

  // Instanced pyramidal RF absorbers (high performance, 1 draw call!)
  const coneGeo = new THREE.ConeGeometry(0.19, 0.42, 4);
  coneGeo.rotateY(Math.PI / 4);
  const coneMat = absorberMaterial();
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
  tintFoam(instancedCones);
  shadeWalls(backWall, leftWall, instancedCones, backCols * rows);
  absorberGroup.add(instancedCones);

  // Removable floor absorbers shown in RS mode (placed between antenna and turntable)
  const rsFloorAbsorberGroup = new THREE.Group();
  const floorConeGeo = new THREE.ConeGeometry(0.14, 0.28, 4);
  floorConeGeo.rotateY(Math.PI / 4);
  const floorCones = new THREE.InstancedMesh(floorConeGeo, coneMat.clone(), 20);
  floorCones.castShadow = true;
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
  tintFoam(floorCones);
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
    new THREE.MeshStandardMaterial()
  );
  finishTurntable(ttDisk);
  ttDisk.position.y = 0.012;
  ttDisk.receiveShadow = true;
  turntableDiskGroup.add(ttDisk);

  const ttRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.09, 0.016, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0x314e5e, metalness: 0.42, roughness: 0.5 })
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
  const tableGroup = assets.table({
    size: [1.42, 0.045, 1.42],
    center: [0, 0.78, 0],
    legSize: [0.06, 0.76, 0.06],
    legY: 0.38,
    legX: [-0.62, 0.62],
    legZ: [-0.62, 0.62],
    wood: 'chamberWood',
  });
  tagComponent(tableGroup, 'table');
  turntableRoot.add(tableGroup);

  // 5. Medical Patient Monitor EUT + Fig A.1 Cable Bundle + Patient Simulator
  const eutGroup = new THREE.Group();
  eutGroup.position.set(0, 0.805, 0);

  const monitorBody = assets.housing('display', [0.42, 0.34, 0.24], [0, 0.19, 0], 0.08, '+x');
  eutGroup.add(monitorBody);

  // Monitor base stand
  const monitorStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.03, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
  );
  monitorStand.position.set(0, 0.015, 0);
  eutGroup.add(monitorStand);

  // Crisp ECG screen facing +X (toward antenna)
  const screenMesh = assets.screen([0.28, 0.22], [0.212, 0.21, 0], '+x');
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
  simBox.castShadow = true;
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
  const bundleMesh = assets.cable(bundleCurve, 28, 0.011, 'bundle');
  eutGroup.add(bundleMesh);

  // Orange fiber-optic monitoring cable exiting rear
  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 0.1, 0.04),
    new THREE.Vector3(-0.52, 0.03, 0.1),
    new THREE.Vector3(-0.72, -0.35, 0.15),
    new THREE.Vector3(-0.85, -0.78, 0.2),
  ]);
  const fiberMesh = assets.cable(fiberCurve, 24, 0.008, 'fiber');
  eutGroup.add(fiberMesh);

  tagComponent(eutGroup, 'eut');
  turntableRoot.add(eutGroup);

  // 6. Non-Conductive Antenna Mast (at x = +1.5, z = 0 -> 3.0 m from turntable)
  const finishAntenna = createAntennaFinish();
  const mastGroup = new THREE.Group();
  mastGroup.position.set(1.5, 0, 0);
  const mastMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.45,
    metalness: 0.05,
  });
  const mastBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), mastMat);
  mastBase.receiveShadow = true;
  mastBase.castShadow = true;
  mastBase.position.y = 0.04;
  mastGroup.add(mastBase);

  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 4.35, 20), mastMat);
  finishChamberFixtures(mastBase, mastPole, simBox);
  mastPole.position.set(0.32, 2.2, 0);
  mastPole.castShadow = true;
  mastGroup.add(mastPole);

  const carriage = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, roughness: 0.4 })
  );
  carriage.castShadow = true;
  finishAntenna(carriage, 'carriage');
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
  finishAntenna(boom, 'spar');
  boom.position.set(-0.08, 0, 0);
  antennaBody.add(boom);

  // Log-periodic dipole elements (tapering smaller toward front -X)
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const len = 0.22 + t * 0.74;
    const xPos = -0.45 + t * 0.52;
    const elem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 8), elemMat);
    elem.rotation.x = Math.PI / 2; // Horizontal polarization by default (elements along Z)
    finishAntenna(elem, 'rod');
    elem.position.set(xPos, 0, 0);
    antennaBody.add(elem);
  }

  // Rear biconical bowtie wings
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 6, 1, true), elemMat);
    wing.material = elemMat.clone();
    wing.material.side = THREE.DoubleSide;
    wing.rotation.x = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    finishAntenna(wing, 'wing');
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
  finishAntenna(hornBoom, 'spar');
  hornBoom.position.set(0.14, 0, 0);
  hornAntennaBody.add(hornBoom);

  // Rectangular waveguide feed chamber
  const feedBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.14), hornWaveguideMat);
  finishAntenna(feedBox, 'feed');
  feedBox.position.set(-0.08, 0, 0);
  hornAntennaBody.add(feedBox);

  // Flared pyramidal open horn aperture facing -X (toward EUT)
  const hornFlare = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.09, 0.34, 4, 1, true),
    hornMat
  );
  hornFlare.castShadow = true;
  hornFlare.rotation.z = Math.PI / 2; // Open wide mouth faces -X
  hornFlare.rotation.x = Math.PI / 4; // Square aperture aligned cleanly with Y/Z
  finishAntenna(hornFlare, 'horn');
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
    color: 0xefcc8d,
    metalness: 0.5,
    roughness: 0.29,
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

  // 8. Illustrative wavefronts, clipped to the room. One clock drives each
  // incident front and its mirror image across the metal plane at y = 0.
  const reWavesGroup = new THREE.Group();
  root.add(reWavesGroup);
  const { width, depth } = floor.geometry.parameters;
  const room = [
    new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    new THREE.Plane(new THREE.Vector3(1, 0, 0), width / 2),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), width / 2),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), depth / 2),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), depth / 2),
  ];
  // The wider camera reveals the floor edges. Clip the helper at the same boundary as the waves.
  floorGrid.material.clippingPlanes = room.slice(1);
  const sphere = new THREE.SphereGeometry(1, 48, 30);
  const contour = new THREE.TorusGeometry(1, 0.004, 6, 96);
  function waveSurface(geometry: THREE.BufferGeometry, color: number) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      clippingPlanes: room,
    }));
    mesh.material.forceSinglePass = true;
    reWavesGroup.add(mesh);
    return mesh;
  }
  const direct = waveSurface(sphere, forward);
  const reflected = waveSurface(sphere, returning);
  // Give the existing spherical fronts a thin readable rim. No extra meshes or render pass.
  direct.material.onBeforeCompile = reflected.material.onBeforeCompile = shader => {
    const varying = 'varying float incidence;\n';
    shader.vertexShader = varying + shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      incidence = dot(normalize(normalMatrix * normal), normalize(mvPosition.xyz));
    `);
    shader.fragmentShader = varying + shader.fragmentShader.replace('#include <opaque_fragment>', `
      float rim = 1.0 - smoothstep(0.02, 0.22, abs(incidence));
      diffuseColor.a *= 0.7 + 9.0 * rim;
      outgoingLight += rim * (diffuse * 2.8 + 0.28);
      #include <opaque_fragment>
    `);
  };
  const contact = waveSurface(contour, returning);
  contact.rotation.x = Math.PI / 2;

  const rsWavesGroup = new THREE.Group();
  // 1.5 m x 1.5 m Uniform Field Area (UFA) translucent grid plane in front of EUT
  const ufaPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.095,
      depthWrite: false,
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

  const beam = createRoute(rsWavesGroup, [new THREE.Vector3(), new THREE.Vector3()], forward, 0.075);
  const rsFronts: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const front = new THREE.Mesh(
      new THREE.RingGeometry(0.294, 0.34, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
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
  const rangeRuler = createDimensionLine(
    new THREE.Vector3(-1.5, 0.08, 1.28),
    new THREE.Vector3(1.5, 0.08, 1.28),
    '3.0 m 测量/照射距离',
    0x0b6e7f,
    new THREE.Vector3(0, 0.18, 0),
    0.78
  );
  l2Group.add(rangeRuler);
  const tableRuler = createDimensionLine(
    new THREE.Vector3(-2.35, 0, 0.72),
    new THREE.Vector3(-2.35, 0.8, 0.72),
    '0.8 m 绝缘桌',
    0x0b6e7f,
    new THREE.Vector3(-0.42, 0, 0),
    0.75
  );
  l2Group.add(tableRuler);
  const reScanCallout = createDimensionLine(
    new THREE.Vector3(2.15, 1.0, 0),
    new THREE.Vector3(2.15, 4.0, 0),
    '1.0–4.0 m 扫高',
    0x0b6e7f,
    new THREE.Vector3(0.55, 0, 0),
    0.75
  );
  l2Group.add(reScanCallout);

  const rsUfaCallout = createLabLabel('1.5 m × 1.5 m 均匀域 (UFA)', {
    fg: '#0e7490',
    border: '#0891b2',
  });
  rsUfaCallout.position.set(-0.92, 2.52, 0);
  rsUfaCallout.visible = false;
  l2Group.add(rsUfaCallout);

  l2Group.visible = false;
  root.add(l2Group);

  // 10. L3 Overlay: Direct Wave vs Ground-Reflected Wave Dual-Path Interference
  const l3Group = new THREE.Group();
  const source = new THREE.Vector3();
  const receiver = new THREE.Vector3();
  const bounce = new THREE.Vector3();
  const directRay = createRoute(l3Group, [source, receiver], forward, 0.068);
  const reflectedRay = createRoute(l3Group, [source, bounce, receiver], returning, 0.068);

  const directLabel = createLabLabel('直达波 (Direct)', {
    fg: '#0369a1',
    border: '#0284c7',
  });
  directLabel.position.set(-0.05, 1.95, 0);
  const reflectLabel = createLabLabel('金属地板反射波 (双径干涉)', {
    fg: '#c2410c',
    border: '#ea580c',
  });
  reflectLabel.position.set(-0.15, 0.34, 0);
  l3Group.add(directLabel, reflectLabel);
  l3Group.visible = false;
  root.add(l3Group);

  // 5B. Floor-Standing Medical Ventilator Workstation on 0.1 m insulating pallet (Ed 4.1 Report p.46)
  const floorCabinetGroup = new THREE.Group();
  const floorIns = assets.support([0.76, 0.1, 0.68], [0, 0.05, 0]);
  floorCabinetGroup.add(floorIns);

  const floorRack = assets.housing('cabinet', [0.56, 0.96, 0.48], [0, 0.58, 0], 0.08, '+x');
  floorCabinetGroup.add(floorRack);

  const floorHead = assets.housing('display', [0.44, 0.34, 0.26], [0, 1.23, 0], 0, '+x');
  floorCabinetGroup.add(floorHead);

  const floorScreen = assets.screen([0.28, 0.22], [0.222, 1.24, 0], '+x');
  floorCabinetGroup.add(floorScreen);
  floorCabinetGroup.visible = false;
  tagComponent(floorCabinetGroup, 'eut');
  turntableRoot.add(floorCabinetGroup);

  const proxDistLabel = createLabLabel('无线近场距离 0.3 m (最高 28 V/m)', {
    fg: '#b45309',
    border: '#d97706',
  });
  proxDistLabel.position.set(-0.78, 2.05, 0);
  proxDistLabel.visible = false;
  l2Group.add(proxDistLabel);

  const reHfLabel = createLabLabel('1–6 GHz 喇叭天线 · 固定高度（不升降）+ 地面铺吸波块', {
    fg: '#b45309',
    border: '#d97706',
  });
  reHfLabel.position.set(0.35, 2.15, 0);
  reHfLabel.visible = false;
  l2Group.add(reHfLabel);

  // Animation clock state
  let elapsed = 0;

  const disposeLighting = lightLab(scene, true);

  return {
    cameraDefaultPos: new THREE.Vector3(7.4, 4.67, 15.75),
    cameraDefaultTarget: new THREE.Vector3(-0.23, 1.63, 0),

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

      const enabled = state.effects !== false;
      reWavesGroup.visible = enabled && !isRS && !isProx;
      rsWavesGroup.visible = isRS || isProx;
      ufaPlane.visible = isRS;
      ufaBorder.visible = isRS;
      // Floor absorbers deployed in RS, Wireless Proximity, and RE 1–6 GHz (GB 4824-2025 free-space)!
      rsFloorAbsorberGroup.visible = isRS || isProx || isReHf;

      // Difficulty overlays
      l2Group.visible = state.tier === 'l2' || state.tier === 'l3';
      tableRuler.visible = !isFloor;
      rangeRuler.visible = !isProx;
      reScanCallout.visible = !isReHf && !isRS && !isProx;
      reHfLabel.visible = isReHf;
      rsUfaCallout.visible = isRS;
      proxDistLabel.visible = isProx;
      l3Group.visible = enabled && state.tier === 'l3' && !isRS && !isProx;
      reflectLabel.visible = !isReHf;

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

      const eutY = isFloor ? 1.24 : 1.05;
      const phase = (elapsed % 9) / 9;
      const radius = 6.6 * phase;
      if (!isRS && !isProx) {
        // RE Low Freq (30 MHz–1 GHz): 1.0m–4.0m height scan; RE High Freq (1–6 GHz Horn): fixed height aligned with EUT!
        antennaHeight = isReHf ? eutY : 2.5 - 1.5 * Math.cos(elapsed * 0.72);
        const angleRad = (elapsed * 0.45) % (Math.PI * 2);
        turntableRoot.rotation.y = angleRad;
        turntableDeg = Math.round(((angleRad * 180) / Math.PI) % 360);

        // Slow teaching cadence, independent of RF frequency and equipment motion.
        if (enabled) {
          const x1 = turntableRoot.position.x;
          const fade = THREE.MathUtils.smoothstep(phase, 0, 0.1)
            * (1 - THREE.MathUtils.smoothstep(phase, 0.77, 1));
          direct.position.set(x1, eutY, 0);
          direct.scale.setScalar(radius);
          direct.material.opacity = fade * 0.07;

          // Mirror construction. Floor contact is the intersection of the
          // incident front with the plane, not a second emission centre.
          reflected.visible = contact.visible = !isReHf && radius > eutY;
          if (reflected.visible) {
            reflected.position.set(x1, -eutY, 0);
            reflected.scale.setScalar(radius);
            const groundRadius = Math.sqrt(radius * radius - eutY * eutY);
            const strength = fade * THREE.MathUtils.smoothstep(groundRadius, 0, 0.6);
            reflected.material.opacity = strength * 0.05;
            contact.position.set(x1, 0.008, 0);
            contact.scale.set(groundRadius, groundRadius, 1);
            contact.material.opacity = strength * 0.31;
          }
        }
      } else {
        // RS or Wireless Proximity mode: step 0/90/180/270 deg
        antennaHeight = isProx ? (isFloor ? 1.22 : 1.05) : 1.55;
        const stepIdx = Math.floor(elapsed / 2.6) % 4;
        const targetRad = (stepIdx * Math.PI) / 2;
        turntableRoot.rotation.y += (targetRad - turntableRoot.rotation.y) * Math.min(1, dt * 5);
        turntableDeg = stepIdx * 90;

        const startX = antennaHolder.position.x - (isProx ? 0.37 : 0.45);
        const travel = startX - (isProx ? -1.3 : -1.1);
        const wavePhase = (elapsed / (isProx ? 4.8 : 8)) % 1;
        if (enabled) {
          beam.points[0].set(startX, antennaHeight, 0);
          beam.points[1].set(startX - travel, antennaHeight, 0);
          beam.refresh();
          beam.show(wavePhase, 0);
        } else {
          beam.hide();
        }
        rsFronts.forEach((front, i) => {
          front.visible = enabled && (!isProx || i === 0);
          if (!front.visible) return;
          const prog = (wavePhase + i / rsFronts.length) % 1;
          front.position.set(startX - prog * travel, antennaHeight, 0);
          const s = isProx ? 0.32 + prog * 0.55 : 0.55 + prog * 1.5;
          front.scale.set(s, s, s);
          const mat = front.material as THREE.MeshBasicMaterial;
          mat.color.setHex(forward);
          mat.opacity = Math.sin(prog * Math.PI) ** 2 * 0.54;
        });
      }

      antennaHolder.position.y += (antennaHeight - antennaHolder.position.y) * Math.min(1, dt * 8);
      carriage.position.y = antennaHolder.position.y;

      if (l3Group.visible) {
        // L3 rays share the wave origin and the same y = 0 reflection plane.
        const h1 = eutY;
        const h2 = antennaHolder.position.y;
        const x1 = turntableRoot.position.x;
        const x2 = antennaHolder.position.x - 0.3;
        const xReflRay = x1 + ((x2 - x1) * h1) / (h1 + h2);
        source.set(x1, h1, 0);
        receiver.set(x2, h2, 0);
        bounce.set(xReflRay, 0, 0);
        directRay.refresh();
        directRay.show(radius / directRay.length, 1);
        if (isReHf) {
          reflectedRay.hide();
        } else {
          reflectedRay.refresh();
          reflectedRay.show(radius / reflectedRay.length, 1);
        }
        directLabel.position.set(0, (h1 + h2) / 2 + 0.22, 0);
      }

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
      disposeLighting();
      scene.remove(root);
    },
  };
};
