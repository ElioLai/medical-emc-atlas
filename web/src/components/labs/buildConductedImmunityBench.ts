import { lightLab } from './lighting';
import { finishBench } from './benchInstruments';
import { finishClamp, finishNetwork } from './instrumentAtlas';
import { createRoute, forward, returning } from './pulseTrail';
import { LabAssets } from './assets';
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
 * Conducted Immunity Multi-Test Bench: EFT (17626.4) / Surge (17626.5) / CS (17626.6) / Dips (17626.11)
 * Strictly reflects:
 * - GRP >= 0.25mm metallic reference plane
 * - EUT & cables on 0.1m insulating support over GRP
 * - EFT cable length: Tabletop 0.5m vs Floor-standing 1.0m (GB/T 17626.4 Fig 11 & Fig 12)
 * - CS CDN distance: 0.1m ~ 0.3m + 50 Ohm termination on AE port (GB/T 17626.6 Fig 10)
 */
export const buildConductedImmunityBench: LabSceneBuilder = (scene) => {
  const assets = new LabAssets();
  const root = new THREE.Group();
  scene.add(root);

  // 1. GRP Ground Reference Plane
  const grpGroup = new THREE.Group();
  const grpMesh = assets.ground([3.4, 0.02, 2.2]);
  grpMesh.position.y = -0.01;
  grpGroup.add(grpMesh);
  const grpEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(3.4, 0.024, 2.2)),
    new THREE.LineBasicMaterial({ color: 0x64748b })
  );
  grpGroup.add(grpEdges);
  tagComponent(grpGroup, 'ci-grp');
  root.add(grpGroup);

  // 2. EUT Group (sits on 0.1m insulating support directly on GRP — dynamically switches Tabletop vs Floor Cabinet!)
  const eutRoot = new THREE.Group();
  eutRoot.position.set(0.45, 0, 0);
  root.add(eutRoot);

  const insSupport = assets.support([0.68, 0.1, 0.54], [0, 0.05, 0]);
  eutRoot.add(insSupport);

  // Tabletop medical monitor unit on 0.1m support
  const tabletopUnit = new THREE.Group();
  const ttBody = assets.housing('display', [0.42, 0.28, 0.26], [0, 0.24, 0]);
  tabletopUnit.add(ttBody);
  const ttScreen = assets.screen([0.28, 0.18], [0, 0.25, 0.132]);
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
  const flBody = assets.housing('cabinet', [0.52, 0.88, 0.42], [0, 0.54, 0]);
  floorUnit.add(flBody);
  const flHead = assets.housing('display', [0.44, 0.28, 0.24], [0, 1.12, 0]);
  floorUnit.add(flHead);
  const flScreen = assets.screen([0.3, 0.18], [0, 1.13, 0.122]);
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
    assets.materials.solid('instrumentCase')
  );
  genBody.castShadow = true;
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
  cdnBox.castShadow = true;
  cdnBox.position.y = 0.09;
  cdnGroup.add(cdnBox);
  const cdnBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x0284c7 })
  );
  finishNetwork(cdnBox, cdnBadge, 'CDN');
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
  termBox.castShadow = true;
  finishBench({ kind: 'immunity', generator: genBody, panel: genStrip, load: termBox });
  termBox.position.set(1.15, 0.06, 0);
  term50Group.add(termBox);
  const termWire = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.68, 0.15, 0),
      new THREE.Vector3(1.06, 0.08, 0),
    ]),
    new THREE.LineBasicMaterial({ color: 0x0f766e })
  );
  assets.wiring.lead(termWire, 'term');
  term50Group.add(termWire);
  const termLabel = createLabLabel('50 Ω 终端匹配负载', {
    offsetY: -78,
    fg: '#0f766e',
    border: '#0f766e',
  });
  termLabel.position.copy(termBox.position);
  term50Group.add(termLabel);
  term50Group.visible = false;
  tagComponent(term50Group, 'ci-cdn');
  root.add(term50Group);

  // 5. Capacitive Coupling Clamp (1.0m long metallic trough, shown in EFT mode per Fig 11/12)
  const clampGroup = new THREE.Group();
  const clampBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.015, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.25 })
  );
  clampBase.castShadow = true;
  clampBase.position.set(-0.32, 0.01, 0.56);
  clampGroup.add(clampBase);

  const clampTrough = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.09, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.72, roughness: 0.28 })
  );
  finishClamp(clampTrough);
  clampTrough.position.set(-0.32, 0.1, 0.56);
  clampGroup.add(clampTrough);

  // Signal cable passing through clamp into EUT
  const sigCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.9, 0.12, 0.56),
    new THREE.Vector3(0.14, 0.12, 0.56),
    new THREE.Vector3(0.32, 0.16, 0.22),
    new THREE.Vector3(0.45, 0.18, 0.12),
  ]);
  const sigCable = assets.cable(sigCurve, 28, 0.008, 'signal');
  clampGroup.add(sigCable);
  tagComponent(clampGroup, 'ci-clamp');
  root.add(clampGroup);

  // Dynamic Power Cable between CDN and EUT (updates when CDN slides!)
  const pwrGeo = new THREE.BufferGeometry();
  pwrGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  const pwrLine = new THREE.Line(pwrGeo, new THREE.LineBasicMaterial({ color: 0x0f172a }));
  assets.wiring.lead(pwrLine, 'power');
  root.add(pwrLine);

  const injection = createRoute(root, Array.from({ length: 4 }, () => new THREE.Vector3()), forward);
  const signal = createRoute(root, sigCurve.getSpacedPoints(28), forward);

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
  const distTagEftTable = createLabLabel('耦合线长 0.5 m (台式图 11)', { offsetY: -26 });
  const distTagEftFloor = createLabLabel('耦合线长 1.0±0.1 m (落地式图 12)', { offsetY: -26 });
  const distTagCs = createLabLabel('注入线长 0.1–0.3 m (CS 图 10)', { offsetY: -26 });
  distTagEftFloor.visible = false;
  distTagCs.visible = false;
  l2Group.add(distTagEftTable, distTagEftFloor, distTagCs);
  l2Group.visible = false;
  root.add(l2Group);

  // L3 Return loop annotation
  const l3Group = new THREE.Group();
  const l3Tag = createLabLabel('共模注入 → EUT 对 GRP 分布电容 → 回流至发生器', {
    fg: '#c2410c',
    border: '#ea580c',
  });
  l3Tag.position.set(-0.2, 0.85, -0.35);
  l3Group.add(l3Tag);
  const common = createRoute(l3Group, [
    new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0.45, 0.012, 0.36),
    new THREE.Vector3(-1.15, 0.012, 0.36), new THREE.Vector3(-1.15, 0.012, 0.2),
  ], returning);
  let lastCdn = NaN;
  l3Group.visible = false;
  root.add(l3Group);

  // Only projected text and the teaching clock change for the EFT reader.
  // The original paths below still use their original vertices and timings.
  const captions = new THREE.Group();
  function pin(part:string,name:string,short:string, x:number, y:number, z:number, offsetY:number, back=false){
    const label=createLabLabel(name, { offsetY, fg:back?'#a5480c':'#12516b', border:back?'#d98748':'#459abb' });
    label.position.set(x,y,z);
    label.userData.readerPart=part;
    label.userData.shortLabel=short;
    captions.add(label);
    return label;
  }
  pin('ci-generator','脉冲发生器','发生器',-1.15,0.36,0,-44);
  const networkPin=pin('ci-cdn','电源线 CDN','CDN',-0.28,0.18,0,-47);
  pin('ci-clamp','信号线耦合夹','耦合夹',-0.32,0.06,0.61,42);
  const devicePin=pin('ci-eut','受试设备 EUT','EUT',0.45,0.38,0,-45);
  pin('ci-grp','参考平面 GRP','GRP',0.78,0.012,0.75,47,true);
  captions.visible=false;
  root.add(captions);
  let lastRoute:string|undefined;
  let lastReplay=0;
  let elapsed = 0;

  const disposeLighting = lightLab(scene);

  return {
    cameraDefaultPos: new THREE.Vector3(0.75, 2.18, 4.36),
    cameraDefaultTarget: new THREE.Vector3(-0.08, 0.06, 0),

    update(dt, state): LabTelemetry {
      if (state.playing) elapsed += dt;

      const mode = state.modeId;
      const isFloor = state.eutMount === 'floor';

      tabletopUnit.visible = !isFloor;
      floorUnit.visible = isFloor;
      clampGroup.visible = mode === 'eft';
      term50Group.visible = mode === 'cs';
      const reader = mode==='eft' && state.eftRoute!==undefined;
      l2Group.visible = state.tier === 'l2' || (state.tier === 'l3' && !reader);
      captions.visible = reader;
      l3Tag.visible = !reader;
      devicePin.position.y = isFloor ? 1.26 : 0.38;
      const enabled = state.effects !== false;
      l3Group.visible = enabled && state.tier === 'l3' && (mode === 'cs' || mode === 'eft');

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

      if (lastCdn !== cdnGroup.position.x) {
        for (let i = 0; i < 4; i++) injection.points[i].fromBufferAttribute(attr, i);
        injection.refresh();
        lastCdn = cdnGroup.position.x;
      }

      // Simulate voltage dip/interruption alarm LED in Dips mode
      const isDipWindow = mode === 'dips' && (elapsed % 3.2) > 1.8 && (elapsed % 3.2) < 2.65;
      const ledColor = isDipWindow ? 0xf59e0b : 0x10b981;
      (ttStatusLed.material as THREE.MeshStandardMaterial).color.setHex(ledColor);
      (ttStatusLed.material as THREE.MeshStandardMaterial).emissive.setHex(ledColor);
      (flStatusLed.material as THREE.MeshStandardMaterial).color.setHex(ledColor);
      (flStatusLed.material as THREE.MeshStandardMaterial).emissive.setHex(ledColor);

      // Distinct illustrations: a dip is a supply state, not an injected pulse.
      if (reader && (state.eftRoute!==lastRoute || (state.eftReplay ?? 0)!==lastReplay)) {
        const keepSignal = lastRoute==='signal' || (lastRoute==='auto' && Math.floor(elapsed/6)%2===1);
        const startSignal = state.eftRoute==='signal' || (state.eftRoute==='auto' && keepSignal);
        elapsed = (startSignal?6:0) + (state.playing?0:1.55);
      }
      lastRoute = reader?state.eftRoute:undefined;
      lastReplay = state.eftReplay ?? 0;
      const t = elapsed % 6;
      const viaClamp = mode === 'eft' && (reader && state.eftRoute!=='auto' ?
        state.eftRoute==='signal' : Math.floor(elapsed / 6) % 2 === 1);
      networkPin.position.x=cdnGroup.position.x;

      if (!enabled) {
        signal.hide();
        injection.hide();
      } else if (mode === 'dips') {
        signal.hide();
        const phase = elapsed % 3.2;
        const drop = THREE.MathUtils.smoothstep(phase, 1.8, 1.98)
          * (1 - THREE.MathUtils.smoothstep(phase, 2.47, 2.65));
        injection.show(-1, 0.86 - 0.82 * drop);
      } else {
        const progress = t / (mode === 'surge' ? 3.8 : 3.1);
        if (viaClamp) {
          injection.hide();
          signal.show(progress);
        } else {
          signal.hide();
          injection.show(progress);
        }
        if (l3Group.visible) {
          const end = viaClamp ? signal.points[signal.points.length - 1] : injection.points[3];
          if (!common.points[0].equals(end)) {
            common.points[0].copy(end);
            common.points[1].set(end.x, 0.012, end.z);
            common.refresh();
          }
          common.show((t - 3) / 2.8, 0.62);
        }
      }

      const levelMap: Record<string, string> = {
        eft: '±2 kV 电源 / ±1 kV 信号',
        surge: '±1 kV 线-线 / ±2 kV 线-地',
        cs: '3 V（生命支持 ISM 10 V）',
        dips: isDipWindow ? '触发暂降/中断（监控报警）' : '100% UT 正常运行中',
      };

      return {
        studyPhase: mode==='cs'||mode==='surge' ? (t < 3 ? 'source' : 'return') : undefined,
        primaryLabel: '线长 / 形态',
        primaryValue: `${isFloor ? '落地式' : '台式'} · ${lengthText}`,
        secondaryLabel: '当前注入参数',
        secondaryValue: levelMap[mode] ?? '--',
        eftReturning: reader && t >= 3.05,
        diagramPhase: mode === 'eft' ? (viaClamp ? '信号线耦合夹' : '电源线 CDN') :
          mode === 'dips' ? (isDipWindow ? '供电暂降或中断' : '正常供电') : undefined,
      };
    },

    seek(seconds) { elapsed = seconds; },

    setHighlight(componentId) {
      applyComponentHighlight(root, componentId);
    },

    dispose() {
      disposeLighting();
      scene.remove(root);
    },
  };
};
