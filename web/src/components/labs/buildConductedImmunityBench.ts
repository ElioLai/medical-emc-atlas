import { lightLab } from './lighting';
import { finishBench } from './benchInstruments';
import { finishNetwork } from './instrumentAtlas';
import { buildEftClamp, buildImmunityCables, csGap, csLoadCenter } from './immunityCables';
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
 * - CS CDN distance: 0.1m ~ 0.3m + single 50 Ohm termination on RF port of one non-injecting CDN (GB/T 17626.6 Fig 10 note b)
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
  insSupport.name = 'ci.support';
  eutRoot.add(insSupport);

  // Tabletop medical monitor unit on 0.1m support
  const tabletopUnit = new THREE.Group();
  const ttBody = assets.housing('display', [0.42, 0.28, 0.26], [0, 0.24, 0]);
  ttBody.name = 'ci.eut.tabletop';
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
  flBody.name = 'ci.eut.floor';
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
  genBody.name = 'ci.generator';
  genGroup.add(genBody);

  const genStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.06, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x0b6e7f, emissive: 0x0b6e7f, emissiveIntensity: 0.35 })
  );
  genStrip.position.set(-1.15, 0.28, 0.215);
  genGroup.add(genStrip);

  tagComponent(genGroup, 'ci-generator');
  root.add(genGroup);

  // 4. CDN placement is derived from the EUT case for each wired setup.
  const cdnGroup = new THREE.Group();
  const cdnBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.18, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.26 })
  );
  cdnBox.name = 'ci.cdn';
  cdnBox.castShadow = true;
  cdnBox.position.y = 0.09;
  cdnGroup.add(cdnBox);
  const cdnBadge = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x0284c7 })
  );
  finishNetwork(cdnBox, cdnBadge, 'CDN');
  cdnBadge.name = 'ci.cdn.panel';
  cdnBadge.position.set(0, 0.1, 0.132);
  cdnGroup.add(cdnBadge);
  cdnGroup.position.set(-0.25, 0, 0);
  tagComponent(cdnGroup, 'ci-cdn');
  root.add(cdnGroup);

  // A second, non-injecting CDN provides the terminated branch in CS.
  const term50Group = new THREE.Group();
  const returnCdn = cdnGroup.clone();
  returnCdn.getObjectByName('ci.cdn')!.name = 'cs.return.cdn';
  returnCdn.getObjectByName('ci.cdn.panel')!.name = 'cs.return.panel';
  term50Group.add(returnCdn);
  const termBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.12, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.5, roughness: 0.35 })
  );
  termBox.name = 'cs.load';
  termBox.castShadow = true;
  finishBench({ kind: 'immunity', generator: genBody, panel: genStrip, load: termBox });
  termBox.position.copy(csLoadCenter);
  term50Group.add(termBox);
  const termLabel = createLabLabel('50 Ω 终端匹配负载', {
    offsetY: 55, align: 'start', compactText: '50 Ω',
    fg: '#0f766e',
    border: '#0f766e',
  });
  termLabel.position.copy(termBox.position);
  term50Group.add(termLabel);
  term50Group.visible = false;
  tagComponent(term50Group, 'ci-cdn');
  root.add(term50Group);

  // 5. Keep every physical cable visible when the illustrative arrows are off.
  const clamp = buildEftClamp(assets);
  const wired = {
    eft: { tabletop: buildImmunityCables(assets, true, false, clamp.aePort),
      floor: buildImmunityCables(assets, true, true, clamp.aePort) },
    cs: { tabletop: buildImmunityCables(assets, false, false, clamp.aePort),
      floor: buildImmunityCables(assets, false, true, clamp.aePort) },
  };
  const assemblies = [...Object.values(wired.eft), ...Object.values(wired.cs)];
  root.add(clamp.group, ...assemblies.map(w => w.group));

  // Surge and voltage dips retain their original supply layout.
  const pwrGeo = new THREE.BufferGeometry();
  pwrGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  const pwrLine = new THREE.Line(pwrGeo, new THREE.LineBasicMaterial({ color: 0x0f172a }));
  assets.wiring.lead(pwrLine, 'power');
  root.add(pwrLine);

  const supplyRoute = createRoute(root, Array.from({ length: 4 }, () => new THREE.Vector3()), forward);

  // L2 Dimension Overlays
  const l2Group = new THREE.Group();
  const supportRuler = createDimensionLine(
    new THREE.Vector3(0.86, 0, 0.34), new THREE.Vector3(0.86, 0.1, 0.34),
    '绝缘支座 0.1±0.05 m', 0x0b6e7f, new THREE.Vector3(), 0.42,
    { offsetY: 66, align: 'end', compactText: 'h = 0.10 m' }
  );
  l2Group.add(supportRuler);
  const distTagEftTable = createLabLabel('耦合线长 0.5 m (台式图 11)',
    { offsetY: -80, align: 'end', compactText: 'CDN–EUT 0.5 m' });
  const distTagEftFloor = createLabLabel('耦合线长 1.0±0.1 m (落地式图 12)',
    { offsetY: -80, align: 'end', compactText: 'CDN–EUT 1.0 m' });
  const distTagCs = createDimensionLine(
    new THREE.Vector3(0, 0.24, 0), new THREE.Vector3(csGap, 0.24, 0),
    'CDN–EUT 水平间距 0.20 m (CS 图 10)', 0x0b6e7f, new THREE.Vector3(), 0.42,
    { offsetY: -78, align: 'end', compactText: 'CDN–EUT 0.20 m' }
  );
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

  // Project pins from the same placement used by the active physical layout.
  const captions = new THREE.Group();
  function pin(part:string,name:string,short:string, x:number, y:number, z:number, offsetY:number, back=false){
    const label=createLabLabel(name, { offsetY, fg:back?'#a5480c':'#12516b', border:back?'#d98748':'#459abb' });
    label.position.set(x,y,z);
    label.userData.readerPart=part;
    label.userData.shortLabel=short;
    captions.add(label);
    return label;
  }
  const generatorPin = pin('ci-generator','脉冲发生器','发生器',-1.15,0.36,0,-44);
  const networkPin=pin('ci-cdn','电源线 CDN','CDN',-0.28,0.18,0,-47);
  pin('ci-clamp','信号线耦合夹','耦合夹',-0.21,0.15,0.70,42);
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
      const layout = mode === 'eft' || mode === 'cs' ? wired[mode][state.eutMount] : undefined;
      for (const w of assemblies) w.group.visible = w === layout;
      clamp.group.visible = mode === 'eft';
      genGroup.position.z = layout?.generatorZ ?? 0;
      eutRoot.position.set(layout?.eutX ?? 0.45, 0, layout?.eutZ ?? 0);
      generatorPin.position.z = genGroup.position.z;
      devicePin.position.copy(eutRoot.position);
      pwrLine.visible = !layout;
      if (layout) supplyRoute.hide();
      const injection = layout?.injection ?? supplyRoute;
      const signal = layout?.signal;
      term50Group.visible = mode === 'cs';
      if (layout?.returnPath) returnCdn.position.x = layout.returnX;
      const reader = mode==='eft' && state.eftRoute!==undefined;
      l2Group.visible = state.tier === 'l2' || (state.tier === 'l3' && !reader);
      captions.visible = reader;
      l3Tag.visible = !reader && mode === 'eft';
      devicePin.position.y = isFloor ? 1.26 : 0.38;
      const enabled = state.effects !== false;
      l3Group.visible = enabled && state.tier === 'l3' && (mode === 'cs' || mode === 'eft');

      let lengthText: string;
      if (layout) {
        // Switching table/floor cannot leave a plug or arrow at an old coordinate.
        cdnGroup.position.set(layout.cdnX, 0, layout.cdnZ);
        lengthText = mode === 'cs' ? '0.20 m（CS 图 10）' :
          isFloor ? '1.0±0.1 m（落地式图 12）' : '0.5 m（台式图 11）';
      } else {
        const cdnX = mode === 'surge' ? -0.35 : -0.38;
        lengthText = mode === 'surge' ? '≤ 2.0 m（浪涌 CDN）' : 'AC 供电直连（Dips）';
        cdnGroup.position.z = 0;
        cdnGroup.position.x += (cdnX - cdnGroup.position.x) * Math.min(1, dt * 6);
        if (lastCdn !== cdnGroup.position.x) {
          const attr = pwrGeo.attributes.position as THREE.BufferAttribute;
          attr.setXYZ(0, -0.88, 0.12, 0);
          attr.setXYZ(1, cdnGroup.position.x - 0.14, 0.1, 0);
          attr.setXYZ(2, cdnGroup.position.x + 0.14, 0.11, 0);
          attr.setXYZ(3, 0.25, 0.15, 0);
          attr.needsUpdate = true;
          for (let i = 0; i < 4; i++) supplyRoute.points[i].fromBufferAttribute(attr, i);
          supplyRoute.refresh();
          lastCdn = cdnGroup.position.x;
        }
      }
      supportRuler.position.set(eutRoot.position.x - 0.45 - (layout ? 0.06 : 0), 0,
        eutRoot.position.z - (layout ? 0.065 : 0));
      const midX = (cdnGroup.position.x + 0.14 + eutRoot.position.x - (isFloor ? 0.26 : 0.21)) / 2;
      distTagEftTable.visible = mode === 'eft' && !isFloor;
      distTagEftFloor.visible = mode === 'eft' && isFloor;
      distTagCs.visible = mode === 'cs';
      distTagEftTable.position.set(midX, 0.13, cdnGroup.position.z);
      distTagEftFloor.position.copy(distTagEftTable.position);
      distTagCs.position.x = cdnGroup.position.x + 0.14;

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
      networkPin.position.set(cdnGroup.position.x, 0.18, cdnGroup.position.z);
      clamp.pulse.hide();
      signal?.hide();
      common.hide();
      layout?.returnPath?.hide();

      if (!enabled) {
        injection.hide();
      } else if (mode === 'dips') {
        const phase = elapsed % 3.2;
        const drop = THREE.MathUtils.smoothstep(phase, 1.8, 1.98)
          * (1 - THREE.MathUtils.smoothstep(phase, 2.47, 2.65));
        injection.show(-1, 0.86 - 0.82 * drop);
      } else {
        const progress = t / (mode === 'surge' ? 3.8 : 3.1);
        if (viaClamp && signal) {
          injection.hide();
          // Separate arrows across the capacitive coupling. No conducting
          // junction is drawn between the generator and the signal core.
          clamp.pulse.show(progress / 0.42);
          signal.show((progress - 0.42) / 0.58);
        } else {
          injection.show(progress);
        }
        if (l3Group.visible && layout?.returnPath) {
          layout.returnPath.show((t - 3) / 2.8, 0.62);
        } else if (l3Group.visible) {
          const path = viaClamp && signal ? signal : injection;
          const end = path.points[path.points.length - 1];
          if (!common.points[0].equals(end)) {
            common.points[0].copy(end);
            common.points[1].set(end.x, 0.012, end.z);
            common.points[2].set(end.x, 0.012, 0.31);
            common.points[4].z = genGroup.position.z + 0.20;
            common.refresh();
          }
          common.show((t - 3) / 2.8, 0.62);
        }
      }

      const levelMap: Record<string, string> = {
        eft: '±2 kV 电源 / ±1 kV 信号',
        surge: '±1 kV 线-线 / ±2 kV 线-地',
        cs: '3 V（YY 生命支持 ISM 10 V / IEC 4.1 6 V）',
        dips: isDipWindow ? '触发暂降/中断（监控报警）' : '100% UT 正常运行中',
      };

      return {
        studyPhase: mode==='cs'||mode==='surge' ? (t < 3 ? 'source' : 'return') : undefined,
        primaryLabel: mode === 'cs' ? '水平间距 / 形态' : '线长 / 形态',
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
