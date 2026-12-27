import { createRenderLoop } from './labs/renderLoop';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Box,
  CheckCircle2,
  Clock,
  Compass,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  Server,
  SlidersHorizontal,
} from 'lucide-react';
import { LAB_SCENES, LAB_SCENE_MAP } from '../data/registry';
import type { DifficultyTier } from '../types/emc';
import { SCENE_BUILDERS } from './labs/sceneRegistry';
import { resolveComponentId, type EutMount, type LabTelemetry } from './labs/sceneTypes';

interface LabViewerProps {
  activeSceneId: string;
  initialModeId: string | null;
  onClearInitialMode: () => void;
  onSelectScene: (sceneId: string, modeId?: string) => void;
  onOpenTestItem: (testId: string) => void;
}

const TIER_META: Record<DifficultyTier, { short: string; label: string; hint: string }> = {
  l1: {
    short: 'L1 入门',
    label: 'L1 · 入门直观看懂流程',
    hint: '专注动画演示与大白话说明，零基础一眼看懂测试过程',
  },
  l2: {
    short: 'L2 布置',
    label: 'L2 · 标准布局与尺寸标尺',
    hint: '在 3D 场景中叠加标准距离/高度标尺与精确条款参数',
  },
  l3: {
    short: 'L3 原理',
    label: 'L3 · 电磁原理与耦合路径',
    hint: '可视化电磁耦合/回流路径，深入理解标准背后的物理机理',
  },
};

export function LabViewer({
  activeSceneId,
  initialModeId,
  onClearInitialMode,
  onSelectScene,
  onOpenTestItem,
}: LabViewerProps) {
  const config = LAB_SCENE_MAP.get(activeSceneId) ?? LAB_SCENES[0];
  const [modeId, setModeId] = useState<string>(config.modes[0].id);
  const [tier, setTier] = useState<DifficultyTier>('l1');
  const [eutMount, setEutMount] = useState<EutMount>('tabletop');
  const [coilAxis, setCoilAxis] = useState<'X' | 'Y' | 'Z'>('Z');
  const [rate, setRate] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1
  );
  const [playing, setPlaying] = useState<boolean>(true);
  const [polarization, setPolarization] = useState<'H' | 'V'>('H');
  const [selectedCompId, setSelectedCompId] = useState<string>(config.components[0].id);
  const [telemetry, setTelemetry] = useState<LabTelemetry>({
    primaryLabel: '状态',
    primaryValue: '运行中',
    secondaryLabel: '参数',
    secondaryValue: '--',
  });
  const [webglError, setWebglError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const stateRef = useRef({ modeId, tier, playing, polarization, eutMount, coilAxis, rate });
  useEffect(() => {
    stateRef.current = { modeId, tier, playing, polarization, eutMount, coilAxis, rate };
    redraw.current?.();
  }, [modeId, tier, playing, polarization, eutMount, coilAxis, rate]);

  const highlightFnRef = useRef<((id: string | null) => void) | null>(null);
  const resetCamFnRef = useRef<(() => void) | null>(null);

  // Clearing a consumed deep link must not reset the selected mode.
  const previousConfig = useRef(config);
  useEffect(() => {
    if (previousConfig.current !== config) {
      previousConfig.current = config;
      setModeId(config.modes[0].id);
      setSelectedCompId(config.components[0].id);
    }
    if (initialModeId && config.modes.some((m) => m.id === initialModeId)) {
      setModeId(initialModeId);
      onClearInitialMode();
    }
  }, [config, initialModeId, onClearInitialMode]);

  useEffect(() => {
    highlightFnRef.current?.(selectedCompId);
    redraw.current?.();
  }, [selectedCompId]);

  const stageRef = useRef<HTMLElement>(null);
  useEffect(() => {
    stageRef.current?.querySelectorAll<HTMLElement>('.active').forEach((button) => {
      const strip = button.parentElement;
      if (!strip || strip.scrollWidth <= strip.clientWidth) return;
      const offset = button.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      if (offset < 0 || offset + button.offsetWidth > strip.clientWidth) {
        strip.scrollLeft += offset - (strip.clientWidth - button.offsetWidth) / 2;
      }
    });
  }, [config, modeId, selectedCompId]);

  // Mount & animate Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const builder = SCENE_BUILDERS[config.id];
    if (!builder) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError('当前浏览器环境暂不支持 WebGL 3D 渲染，您仍可点击下方组件标签阅读全部标准布局与原理说明。');
      return;
    }
    setWebglError(null);

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;
    const pixelRatio = () => Math.min(window.devicePixelRatio, container.clientWidth < 600 ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(width, height);
    renderer.localClippingEnabled = config.id === 'chamber-3m';
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 80);

    const controller = builder(scene);
    const rim = new THREE.DirectionalLight(0xd4eeff, 0.68);
    rim.position.set(-3, 4, -4);
    scene.add(rim);
    scene.traverse((node) => {
      if (node instanceof THREE.DirectionalLight && node.castShadow) {
        node.shadow.radius = 2.5;
        node.shadow.normalBias = 0.008;
      }
    });
    // Preserve horizontal framing on portrait screens without moving lab objects.
    const fitCamera = () => {
      camera.zoom = Math.min(1, Math.max(0.53, camera.aspect / 1.32));
      camera.updateProjectionMatrix();
    };
    fitCamera();
    camera.position.copy(controller.cameraDefaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 1.0;
    controls.maxDistance = 14;
    controls.target.copy(controller.cameraDefaultTarget);
    controls.update();

    highlightFnRef.current = (id) => controller.setHighlight(id);
    resetCamFnRef.current = () => {
      camera.position.copy(controller.cameraDefaultPos);
      controls.target.copy(controller.cameraDefaultTarget);
      controls.update();
    };
    controller.setHighlight(config.components[0].id);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const targets: THREE.Object3D[] = [];
      scene.traverseVisible((node) => {
        if (node instanceof THREE.Mesh && resolveComponentId(node)) targets.push(node);
      });
      const hits = raycaster.intersectObjects(targets, false);
      for (const hit of hits) {
        const compId = resolveComponentId(hit.object);
        if (compId) {
          setSelectedCompId(compId);
          break;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        fitCamera();
        renderer.setPixelRatio(pixelRatio());
        renderer.setSize(w, h);
        redraw.current?.();
      }
    });
    resizeObs.observe(container);

    let hudAccum = 0;
    let previous: typeof stateRef.current | undefined;
    let lastHud: LabTelemetry | undefined;
    const loop = createRenderLoop(container, (dt) => {
      const state = stateRef.current;
      // Freeze interpolated equipment too. If the user changes the setup while
      // paused, settle its transforms once without advancing the scene clock.
      const setupChanged = !previous || previous.modeId !== state.modeId
        || previous.eutMount !== state.eutMount || previous.coilAxis !== state.coilAxis
        || previous.polarization !== state.polarization;
      const step = state.playing ? dt * state.rate : setupChanged ? 1 : 0;
      const latestTelemetry = controller.update(step, state);
      previous = state;
      controls.update();
      renderer.render(scene, camera);

      hudAccum += dt;
      if (hudAccum >= 0.12 || !state.playing || setupChanged) {
        hudAccum = 0;
        if (!lastHud || lastHud.primaryLabel !== latestTelemetry.primaryLabel
          || lastHud.primaryValue !== latestTelemetry.primaryValue
          || lastHud.secondaryLabel !== latestTelemetry.secondaryLabel
          || lastHud.secondaryValue !== latestTelemetry.secondaryValue) {
          setTelemetry(latestTelemetry);
          lastHud = latestTelemetry;
        }
      }
      return state.playing;
    });
    redraw.current = loop.invalidate;
    controls.addEventListener('change', loop.invalidate);

    return () => {
      controls.removeEventListener('change', loop.invalidate);
      redraw.current = null;
      loop.dispose();
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      // Tables, displays and cable runs may share resources within this scene.
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const maps = new Set<THREE.Texture>();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.Sprite || node instanceof THREE.Line) {
          if (node instanceof THREE.InstancedMesh) node.dispose();
          if (!(node instanceof THREE.Sprite)) geometries.add(node.geometry);
          for (const material of [node.material].flat()) {
            if (material.map) maps.add(material.map);
            materials.add(material);
          }
        }
        if (node instanceof THREE.DirectionalLight) node.shadow.dispose();
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      maps.forEach((map) => map.dispose());
      controller.dispose();
      renderer.dispose();
      highlightFnRef.current = null;
      resetCamFnRef.current = null;
    };
  }, [config]);

  const activeComp =
    config.components.find((c) => c.id === selectedCompId) ?? config.components[0];
  const activeMode = config.modes.find((m) => m.id === modeId) ?? config.modes[0];

  const cycleAxis = () =>
    setCoilAxis((a) => (a === 'Z' ? 'X' : a === 'X' ? 'Y' : 'Z'));

  const quickTestLinks: { label: string; sceneId: string; modeId: string }[] = [
    { label: 'RE 低频 30M–1G', sceneId: 'chamber-3m', modeId: 're' },
    { label: 'RE 高频 1–6G 喇叭', sceneId: 'chamber-3m', modeId: 're-hf' },
    { label: 'RS 辐射抗扰', sceneId: 'chamber-3m', modeId: 'rs' },
    { label: '无线近场 28V/m', sceneId: 'chamber-3m', modeId: 'prox' },
    { label: 'ESD 静电放电', sceneId: 'esd-bench', modeId: 'contact' },
    { label: 'CE 传导发射', sceneId: 'ce-power-bench', modeId: 'ce' },
    { label: '谐波 / 闪烁', sceneId: 'ce-power-bench', modeId: 'power' },
    { label: 'EFT 脉冲群', sceneId: 'conducted-immunity-bench', modeId: 'eft' },
    { label: 'Surge 浪涌', sceneId: 'conducted-immunity-bench', modeId: 'surge' },
    { label: 'CS 传导抗扰', sceneId: 'conducted-immunity-bench', modeId: 'cs' },
    { label: 'Dips 电压暂降', sceneId: 'conducted-immunity-bench', modeId: 'dips' },
    { label: 'PFMF 工频磁场', sceneId: 'magnetic-lab', modeId: 'pfmf' },
    { label: 'Ed4.1 近场磁场', sceneId: 'magnetic-lab', modeId: 'prox-mag' },
  ];

  return (
    <section ref={stageRef} aria-labelledby="lab-heading">
      <div className="section-header">
        <div>
          <h1 id="lab-heading">3D 互动 EMC 实验室（全 13 项覆盖）</h1>
          <details className="lab-intro">
            <summary>实验室导览</summary>
            <p className="section-desc">
              完整涵盖辐射低频/1–6 GHz 喇叭高频、辐射抗扰度、无线近场、静电放电、传导发射/谐波闪烁、脉冲群/浪涌/传导抗扰/电压暂降及工频/近场磁场。支持一键切换{' '}
              <strong>台式 ↔ 落地式</strong> 布置与 <strong>L1 → L2 → L3</strong> 分层教学。
            </p>
          </details>
        </div>
      </div>

      {/* Quick 1-click directory of ALL EMC test items so nothing looks hidden */}
      <div className="quick-test-bar" role="group" aria-label="全部 EMC 测试项目一键直达">
        <span className="quick-test-label">全部测试直达：</span>
        {quickTestLinks.map((item) => {
          const isActive = config.id === item.sceneId && modeId === item.modeId;
          return (
            <button
              key={`${item.sceneId}-${item.modeId}`}
              type="button"
              aria-pressed={isActive}
              className={`quick-test-pill ${isActive ? 'active' : ''}`}
              onClick={() => {
                if (config.id === item.sceneId) {
                  setModeId(item.modeId);
                } else {
                  onSelectScene(item.sceneId, item.modeId);
                }
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Scene Switcher + Tabletop/Floor-Standing + Tier Selector */}
      <div className="lab-switcher-bar">
        <div className="scene-pills" role="group" aria-label="选择 3D 实验场景">
          {LAB_SCENES.map((sceneItem) => (
            <button
              key={sceneItem.id}
              type="button"
              id={`lab-scene-${sceneItem.id}`}
              aria-pressed={sceneItem.id === config.id}
              className={`pill-btn ${sceneItem.id === config.id ? 'active' : ''}`}
              onClick={() => onSelectScene(sceneItem.id)}
            >
              <Box size={15} aria-hidden="true" />
              {sceneItem.shortTitle}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Tabletop vs Floor-standing EUT Mount Toggle */}
          <div className="tier-selector" role="group" aria-label="切换台式或落地式样品形态">
            <button
              type="button"
              id="lab-mount-tabletop"
              aria-pressed={eutMount === 'tabletop'}
              className={`tier-btn ${eutMount === 'tabletop' ? 'active' : ''}`}
              onClick={() => setEutMount('tabletop')}
              title="台式/桌面医疗设备布置"
            >
              <Monitor size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
              台式设备
            </button>
            <button
              type="button"
              id="lab-mount-floor"
              aria-pressed={eutMount === 'floor'}
              className={`tier-btn ${eutMount === 'floor' ? 'active' : ''}`}
              onClick={() => setEutMount('floor')}
              title="落地式大型医疗机柜/推车布置"
            >
              <Server size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
              落地式设备
            </button>
          </div>

          <div className="tier-selector" role="group" aria-label="选择学习难度层级">
            {(['l1', 'l2', 'l3'] as DifficultyTier[]).map((t) => (
              <button
                key={t}
                type="button"
                id={`lab-tier-${t}`}
                aria-pressed={tier === t}
                className={`tier-btn ${tier === t ? 'active' : ''}`}
                onClick={() => setTier(t)}
              >
                {TIER_META[t].short}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lab-grid">
        {/* Left: Interactive 3D Viewport */}
        <div className="lab-stage-card">
          <div className="lab-toolbar">
            <div className="mode-group" role="group" aria-label="测试模式">
              {config.modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  id={`lab-mode-${m.id}`}
                  aria-pressed={m.id === modeId}
                  className={`mode-chip ${m.id === modeId ? 'active' : ''}`}
                  onClick={() => setModeId(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="stage-actions">
              <label className="playback-rate">
                演示速度
                <select value={rate} onChange={(event) => setRate(Number(event.target.value))}>
                  <option value={0.25}>0.25×</option>
                  <option value={0.5}>0.5×</option>
                  <option value={0.75}>0.75×</option>
                  <option value={1}>1×</option>
                </select>
              </label>
              {config.id === 'chamber-3m' && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setPolarization((p) => (p === 'H' ? 'V' : 'H'))}
                  title="切换天线水平/垂直极化"
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  极化：{polarization === 'H' ? '水平 H' : '垂直 V'}
                </button>
              )}
              {config.id === 'magnetic-lab' && modeId === 'pfmf' && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={cycleAxis}
                  title="旋转工频磁场感应线圈 X/Y/Z 轴向"
                >
                  <Compass size={14} aria-hidden="true" />
                  磁场轴向：{coilAxis} 轴
                </button>
              )}
              <button
                type="button"
                className="icon-btn primary"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                {playing ? '暂停动画' : '播放动画'}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => resetCamFnRef.current?.()}
                title="重置 3D 视角"
              >
                <RotateCcw size={14} aria-hidden="true" />
                重置视角
              </button>
            </div>
          </div>

          <div className="canvas-viewport">
            {webglError ? (
              <div style={{ padding: '2rem', color: 'var(--ink-secondary)' }}>{webglError}</div>
            ) : (
              <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
            )}

            <div className="canvas-hud-top">
              <div className="hud-pill">
                {telemetry.primaryLabel}：<strong>{telemetry.primaryValue}</strong>
              </div>
              <div className="hud-pill">
                {telemetry.secondaryLabel}：<strong>{telemetry.secondaryValue}</strong>
              </div>
            </div>
          </div>
          <div className="canvas-hud-bottom">
            <div className="hud-pill">{TIER_META[tier].hint}</div>
            <div className="hud-pill">拖拽旋转 · 滚轮缩放 · 点击设备查看解说</div>
          </div>

          <div className="component-quick-strip" aria-label="点击切换场景组件解说">
            {config.components.map((comp) => (
              <button
                key={comp.id}
                type="button"
                aria-pressed={comp.id === activeComp.id}
                className={`hotspot-chip ${comp.id === activeComp.id ? 'active' : ''}`}
                onClick={() => setSelectedCompId(comp.id)}
              >
                {comp.name.split('（')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Tiered Educational Inspector */}
        <aside className="lab-inspector" aria-label="当前组件与标准布置解说">
          <div>
            <div className="inspector-head">
              <span className="badge badge-neutral">{activeComp.tag}</span>
              <span
                className={`badge ${
                  activeComp.reviewStatus === 'verified' ? 'badge-verified' : 'badge-draft'
                }`}
              >
                {activeComp.reviewStatus === 'verified' ? (
                  <>
                    <CheckCircle2 size={12} aria-hidden="true" /> 已核对原文
                  </>
                ) : (
                  <>
                    <Clock size={12} aria-hidden="true" /> 待核原版
                  </>
                )}
              </span>
            </div>
            <h2 key={activeComp.id} aria-live="polite" className="inspector-title">{activeComp.name}</h2>
            <div className="dimension-clause">{activeComp.clause}</div>
          </div>

          <div className="tier-callout">
            <span className="tier-callout-label">{TIER_META[tier].label}</span>
            <div>{activeComp.levels[tier]}</div>
          </div>

          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            <strong>当前模式说明（{activeMode.badge}）：</strong>
            {activeMode.summary}
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.84rem',
                fontWeight: 700,
                color: 'var(--ink-secondary)',
                marginBottom: '0.55rem',
              }}
            >
              <Ruler size={15} aria-hidden="true" />
              标准关键布线与距离尺寸（{config.dimensions.length} 项）
            </div>
            <div className="dimension-list">
              {config.dimensions.map((d) => (
                <div key={d.id} className="dimension-row">
                  <strong>{d.label}</strong>
                  <p>{d.detail}</p>
                  <span className="dimension-clause">{d.clause}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {config.relatedTestIds.map((tid) => (
              <button
                key={tid}
                type="button"
                className="icon-btn"
                onClick={() => onOpenTestItem(tid)}
              >
                查看「{tid.toUpperCase()}」限值与例外规则 →
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
