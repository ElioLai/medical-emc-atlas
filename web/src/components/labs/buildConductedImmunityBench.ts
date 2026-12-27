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
 * Conducted Immunity Multi-Test Bench: EFT (17626.4) / Surge (17626.5) / CS (17626.6) / Dips (17626.11)
 * Strictly reflects:
 * - GRP >= 0.25mm metallic reference plane
 * - EUT & cables on 0.1m insulating support over GRP
 * - EFT cable length: Tabletop 0.5m vs Floor-standing 1.0m (GB/T 17626.4 Fig 11 & Fig 12)
 * - CS CDN distance: 0.1m ~ 0.3m + 50 Ohm termination on AE port (GB/T 17626.6 Fig 10)
 */
export const buildConductedImmunityBench: LabSceneBuilder = (scene) => {
  const root = new THREE.Group();
  scene.add(root);

  root.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.1));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(3.2, 5.0, 3.8);
  keyLight.castShadow = true;
  root.add(keyLight);

  // 1. GRP Ground Reference Plane
  const grpGroup = new THREE.Group();
  const grpMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.02, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.3 })
  );
  grpMesh.position.y = -0.01;
  grpMesh.receiveShadow = true;
  grpGroup.add(grpMesh);
  const grpEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.4, 0.024, 2.2)),
    new THREE.LineBasicMaterial({ color: 0x64748b })
  );
  grpGroup.add(grpEdges);
  tagComponent(grpGroup, 'ci-grp');
  root.add(grpGroup);

  const ecgTex = createEcgScreenTexture();

  // 2. EUT Group (sits on 0.1m insulating support directly on GRP — dynamically switches Tabletop vs Floor Cabinet!)
  const eutRoot = new THREE.Group();
  eutRoot.position.set(0.45, 0, 0);
  root.add(eutRoot);

  const insSupport = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.1, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xe5d3b3, roughness: 0.82 })
  );
  insSupport.position.y = 0.05;
  eutRoot.add(insSupport);

  // Tabletop medical monitor unit on 0.1m support
  const tabletopUnit = new THREE.Group();
  const ttBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
  );
  finishBox(ttBody, 'display');
  ttBody.position.y = 0.24;
  tabletopUnit.add(ttBody);
  const ttScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.18),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  ttScreen.position.set(0, 0.25, 0.132);
  tabletopUnit.add(ttScreen);
  const ttStatusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.02, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.6 })
  );
  ttStatusLed.position.set(0, 0.39, 0.08);
  tabletopUnit.add(ttStatusLed);
  eutRoot.add(tabletopUnit);

  // Floor-standing medical cabinet unit on 0.1m support
  const floorUnit = new THREE.Group();
  const flBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.88, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38 })
  );
  finishBox(flBody, 'cabinet');
  flBody.position.y = 0.54;
  floorUnit.add(flBody);
  const flHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.28, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34 })
  );
  finishBox(flHead, 'display');
  flHead.position.y = 1.12;
  floorUnit.add(flHead);
  const flScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.18),
    new THREE.MeshBasicMaterial({ map: ecgTex })
  );
  flScreen.position.set(0, 1.13, 0.122);
  floorUnit.add(flScreen);
  const flStatusLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.025, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.6 })
  );
  flStatusLed.position.set(0, 1.275, 0.08);
  floorUnit.add(flStatusLed);
  floorUnit.visible = false;
  eutRoot.add(floorUnit);

  tagComponent(eutRoot, 'ci-eut');

  // 3. Multi-Test Generator on left side of GRP
  const genGroup = new THREE.Group();
  const genBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.36, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.25 })
  );
  genBody.position.set(-1.15, 0.18, 0);
  genGroup.add(genBody);

  const genStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.06, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, emissive: 0x0b6e7f, emissiveIntensity: 0.35 })
  );
  genStrip.position.set(-1.15, 0.28, 0.215);
  genGroup.add(genStrip);

  tagComponent(genGroup, 'ci-generator');
  root.add(genGroup);

  // 4. CDN (Coupling/Decoupling Network) — slides cleanly between 0.25m (CS), 0.5m (EFT tabletop), 1.0m (EFT floor)
  const cdnGroup = new THREE.Group();
  const cdnBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.18, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.26 })
  );
  cdnBox.position.y = 0.09;
  cdnGroup.add(cdnBox);
  const cdnBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x0284c7 })
  );
  finishBox(cdnBadge, 'panel');
  cdnBadge.position.set(0, 0.1, 0.132);
  cdnGroup.add(cdnBadge);
  cdnGroup.position.set(-0.25, 0, 0);
  tagComponent(cdnGroup, 'ci-cdn');
  root.add(cdnGroup);

  // 50 Ohm Termination Load on secondary port (shown in CS mode per GB/T 17626.6 Fig 10)
  const term50Group = new THREE.Group();
  const termBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.12, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.5, roughness: 0.35 })
  );
  termBox.position.set(1.15, 0.06, 0);
  term50Group.add(termBox);
  const termWire = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.68, 0.15, 0),
      new THREE.Vector3(1.06, 0.08, 0),
    ]),
    new THREE.LineBasicMaterial({ color: 0x0f766e })
  );
  term50Group.add(termWire);
  const termSprite = createLabelSprite('50 Ω 终端匹配负载', {
    fg: '#0f766e',
    border: '#0f766e',
    scale: 0.38,
  });
  termSprite.position.set(1.15, 0.28, 0);
  term50Group.add(termSprite);
  term50Group.visible = false;
  root.add(term50Group);

  // 5. Capacitive Coupling Clamp (1.0m long metallic trough, shown in EFT mode per Fig 11/12)
  const clampGroup = new THREE.Group();
  const clampBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.015, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.25 })
  );
  clampBase.position.set(-0.32, 0.01, 0.56);
  clampGroup.add(clampBase);

  const clampTrough = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.09, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.72, roughness: 0.28 })
  );
  finishBox(clampTrough, 'clamp');
  clampTrough.position.set(-0.32, 0.1, 0.56);
  clampGroup.add(clampTrough);

  // Signal cable passing through clamp into EUT
  const sigCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.9, 0.12, 0.56),
    new THREE.Vector3(0.14, 0.12, 0.56),
    new THREE.Vector3(0.32, 0.16, 0.22),
    new THREE.Vector3(0.45, 0.18, 0.12),
  ]);
  const sigCable = new THREE.Mesh(
    new THREE.TubeGeometry(sigCurve, 28, 0.008, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x334155 })
  );
  clampGroup.add(sigCable);
  tagComponent(clampGroup, 'ci-clamp');
  root.add(clampGroup);

  // Dynamic Power Cable between CDN and EUT (updates when CDN slides!)
  const pwrGeo = new THREE.BufferGeometry();
  pwrGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  const pwrLine = new THREE.Line(pwrGeo, new THREE.LineBasicMaterial({ color: 0x0f172a }));
  root.add(pwrLine);

  // Animated injected pulse spheres traveling CDN -> EUT
  const pulseParticles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 })
    );
    root.add(p);
    pulseParticles.push(p);
  }

  // L2 Dimension Overlays
  const l2Group = new THREE.Group();
  l2Group.add(
    createDimensionLine(
      new THREE.Vector3(0.86, 0, 0.34),
      new THREE.Vector3(0.86, 0.1, 0.34),
      '绝缘支座 0.1±0.05 m',
      0x0b6e7f,
      new THREE.Vector3(0.28, 0.14, 0),
      0.42
    )
  );
  const distTagEftTable = createLabelSprite('耦合线长 0.5 m (台式图 11)', { scale: 0.42 });
  const distTagEftFloor = createLabelSprite('耦合线长 1.0±0.1 m (落地式图 12)', { scale: 0.42 });
  const distTagCs = createLabelSprite('注入线长 0.1–0.3 m (CS 图 10)', { scale: 0.42 });
  distTagEftFloor.visible = false;
  distTagCs.visible = false;
  l2Group.add(distTagEftTable, distTagEftFloor, distTagCs);
  l2Group.visible = false;
  root.add(l2Group);

  // L3 Return loop annotation
  const l3Group = new THREE.Group();
  const l3Tag = createLabelSprite('共模注入 → EUT 对 GRP 分布电容 → 回流至发生器', {
    fg: '#c2410c',
    border: '#ea580c',
    scale: 0.44,
  });
  l3Tag.position.set(-0.2, 0.85, -0.35);
  l3Group.add(l3Tag);
  l3Group.visible = false;
  root.add(l3Group);

  let elapsed = 0;

  return {
    cameraDefaultPos: new THREE.Vector3(0.35, 1.95, 2.75),
    cameraDefaultTarget: new THREE.Vector3(-0.08, 0.42, 0.08),

    update(dt, state): LabTelemetry {
      if (state.playing) elapsed += dt;

      const mode = state.modeId;
      const isFloor = state.eutMount === 'floor';

      tabletopUnit.visible = !isFloor;
      floorUnit.visible = isFloor;
      clampGroup.visible = mode === 'eft';
      term50Group.visible = mode === 'cs';
      l2Group.visible = state.tier === 'l2' || state.tier === 'l3';
      l3Group.visible = state.tier === 'l3';

      // Set exact CDN position by standard mode & mount type
      let cdnX = -0.25;
      let lengthText = '0.5 m（台式 EFT）';
      if (mode === 'eft') {
        cdnX = isFloor ? -0.68 : -0.28;
        lengthText = isFloor ? '1.0±0.1 m（落地式图 12）' : '0.5 m（台式图 11）';
      } else if (mode === 'cs') {
        cdnX = 0.02; // 0.1–0.3 m short RF injection cable!
        lengthText = '0.1–0.3 m（CS 图 10）';
      } else if (mode === 'surge') {
        cdnX = -0.35;
        lengthText = '≤ 2.0 m（浪涌 CDN）';
      } else {
        cdnX = -0.38;
        lengthText = 'AC 供电直连（Dips）';
      }

      cdnGroup.position.x += (cdnX - cdnGroup.position.x) * Math.min(1, dt * 6);
      const midX = (cdnGroup.position.x + 0.35) / 2;
      const midY = isFloor ? 0.56 : 0.48;
      distTagEftTable.visible = mode === 'eft' && !isFloor;
      distTagEftFloor.visible = mode === 'eft' && isFloor;
      distTagCs.visible = mode === 'cs';
      distTagEftTable.position.set(midX, midY, -0.12);
      distTagEftFloor.position.set(midX, midY, -0.12);
      distTagCs.position.set(midX, midY, -0.12);

      // Update cable endpoints
      const attr = pwrGeo.attributes.position as THREE.BufferAttribute;
      attr.setXYZ(0, -0.88, 0.12, 0);
      attr.setXYZ(1, cdnGroup.position.x - 0.14, 0.1, 0);
      attr.setXYZ(2, cdnGroup.position.x + 0.14, 0.11, 0);
      attr.setXYZ(3, 0.25, 0.15, 0);
      attr.needsUpdate = true;

      // Mode-specific pulse color, speed, and Dips voltage dropout simulation
      const modeColor =
        mode === 'surge'
          ? 0xf97316
          : mode === 'cs'
          ? 0x06b6d4
          : mode === 'dips'
          ? 0xeab308
          : 0x0ea5e9;
      const speed = mode === 'eft' ? 1.15 : mode === 'surge' ? 0.45 : 0.65;

      // Simulate voltage dip/interruption alarm LED in Dips mode
      const isDipWindow = mode === 'dips' && (elapsed % 3.2) > 1.8 && (elapsed % 3.2) < 2.65;
      const ledColor = isDipWindow ? 0xf59e0b : 0x10b981;
      (ttStatusLed.material as THREE.MeshStandardMaterial).color.setHex(ledColor);
      (ttStatusLed.material as THREE.MeshStandardMaterial).emissive.setHex(ledColor);
      (flStatusLed.material as THREE.MeshStandardMaterial).color.setHex(ledColor);
      (flStatusLed.material as THREE.MeshStandardMaterial).emissive.setHex(ledColor);

      pulseParticles.forEach((p, i) => {
        const u = (elapsed * speed + i / pulseParticles.length) % 1;
        const x = cdnGroup.position.x + 0.12 + u * (0.28 - cdnGroup.position.x);
        const y = 0.12 + Math.sin(u * Math.PI) * 0.04;
        p.position.set(x, y, 0);
        p.visible = !isDipWindow;
        (p.material as THREE.MeshBasicMaterial).color.setHex(modeColor);
        const s = mode === 'surge' ? 1.45 : 1.0;
        p.scale.set(s, s, s);
      });

      const levelMap: Record<string, string> = {
        eft: '±2 kV 电源 / ±1 kV 信号',
        surge: '±1 kV 线-线 / ±2 kV 线-地',
        cs: '3 V（生命支持 ISM 10 V）',
        dips: isDipWindow ? '触发暂降/中断（监控报警）' : '100% UT 正常运行中',
      };

      return {
        primaryLabel: '线长 / 形态',
        primaryValue: `${isFloor ? '落地式' : '台式'} · ${lengthText}`,
        secondaryLabel: '当前注入参数',
        secondaryValue: levelMap[mode] ?? '--',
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
