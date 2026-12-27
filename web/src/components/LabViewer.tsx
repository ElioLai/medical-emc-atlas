import { useLocale } from '../i18n/locale';
import { createRenderLoop } from './labs/renderLoop';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createLabCamera, type ViewAction } from './labs/labCamera';
import { createCallouts } from './labs/callouts';
import {
  Box,
  Focus,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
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
import { type EutMount, type LabTelemetry } from './labs/sceneTypes';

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
    label: '组件的作用',
    hint: '点选设备，了解它在测试中的作用',
  },
  l2: {
    short: 'L2 布置',
    label: '布置与尺寸',
    hint: '对照场景标尺，查看布置与距离',
  },
  l3: {
    short: 'L3 原理',
    label: '电磁原理',
    hint: '结合图例，理解干扰与耦合原理',
  },
};

// Diagram keys describe only the current overlay, not additional test settings.
function diagramKey(mode: string, detail: boolean, phase?: string) {
  switch (mode) {
    case 're': return ['直达波', '地面反射'];
    case 're-hf': return ['受试设备向外辐射'];
    case 'rs': return ['天线向均匀域照射'];
    case 'prox': return ['近距离照射'];
    case 'contact':
    case 'air': return ['放电位置', detail ? '分布耦合与枪线回流' : ''];
    case 'ce': return ['电源线骚扰', detail ? '共模回流' : '', '接收机取样'];
    case 'power': return ['交流供电'];
    case 'eft': return [phase ?? '交替耦合', detail ? '共模回流' : ''];
    case 'surge': return ['浪涌施加路径'];
    case 'dips': return [phase ?? '供电状态'];
    case 'cs': return ['射频注入', detail ? '共模回流' : ''];
    case 'pfmf': return ['磁场沿线圈轴向交替换向'];
    case 'prox-mag': return ['探头附近的局部交变磁场'];
    default: return [];
  }
}

export function LabViewer({
  activeSceneId,
  initialModeId,
  onClearInitialMode,
  onSelectScene,
  onOpenTestItem,
}: LabViewerProps) {
  const { tr, english } = useLocale();
  const config = LAB_SCENE_MAP.get(activeSceneId) ?? LAB_SCENES[0];
  const [modeId, setModeId] = useState<string>(config.modes[0].id);
  const [tier, setTier] = useState<DifficultyTier>('l1');
  const [eutMount, setEutMount] = useState<EutMount>('tabletop');
  const [coilAxis, setCoilAxis] = useState<'X' | 'Y' | 'Z'>('Z');
  const [rate, setRate] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1
  );
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [effects, setEffects] = useState(true);
  const [polarization, setPolarization] = useState<'H' | 'V'>('H');
  const [selectedCompId, setSelectedCompId] = useState<string>(config.components[0].id);
  const [available, setAvailable] = useState<Set<string> | null>(null);
  const [telemetry, setTelemetry] = useState<LabTelemetry>({
    primaryLabel: tr('状态'),
    primaryValue: tr('运行中'),
    secondaryLabel: tr('参数'),
    secondaryValue: '--',
  });
  const [webglError, setWebglError] = useState<string | null>(null);

  // Translate each part independently of live angles and numeric readings.
  const reading = (value: string) => english ? value.split(' · ').map(tr).join(' · ') : value;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const stateRef = useRef({ modeId, tier, playing, polarization, eutMount, coilAxis, effects, rate });
  useEffect(() => {
    stateRef.current = { modeId, tier, playing, polarization, eutMount, coilAxis, effects, rate };
    redraw.current?.();
  }, [modeId, tier, playing, polarization, eutMount, coilAxis, effects, rate]);

  const highlightFnRef = useRef<((id: string | null) => void) | null>(null);
  const view = useRef<((action: ViewAction, id: string) => void) | null>(null);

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
  }, [config, modeId, selectedCompId, tr]);

  const refreshLabels = useRef<((translate: typeof tr) => void) | null>(null);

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
    const nav = createLabCamera(scene, camera, renderer.domElement, config.id, controller, setSelectedCompId);
    const labels = createCallouts(scene, container);
    refreshLabels.current = translate => {
      labels.translate(translate);
      redraw.current?.();
    };
    nav.resize();
    labels.resize(width, height);
    view.current = (action, id) => {
      nav.action(action, id, stateRef.current);
      redraw.current?.();
    };
    highlightFnRef.current = (id) => controller.setHighlight(id);
    controller.setHighlight(config.components[0].id);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        nav.resize();
        labels.resize(w, h);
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
      const layoutChanged = !previous || previous.modeId !== state.modeId || previous.eutMount !== state.eutMount;
      const setupChanged = layoutChanged || previous?.coilAxis !== state.coilAxis
        || previous?.polarization !== state.polarization;
      const step = state.playing ? dt * state.rate : setupChanged ? 1 : 0;
      const latestTelemetry = controller.update(step, state);
      if (layoutChanged) {
        nav.reset(state);
        const ids = nav.visibleIds();
        setAvailable(ids);
        setSelectedCompId(current => ids.has(current) ? current :
          config.components.find(part => ids.has(part.id))?.id ?? config.components[0].id);
      }
      previous = state;
      const moving = nav.update(dt);
      renderer.render(scene, camera);
      labels.update(camera);

      hudAccum += dt;
      if (hudAccum >= 0.12 || !state.playing || setupChanged) {
        hudAccum = 0;
        if (!lastHud || lastHud.primaryLabel !== latestTelemetry.primaryLabel
          || lastHud.primaryValue !== latestTelemetry.primaryValue
          || lastHud.secondaryLabel !== latestTelemetry.secondaryLabel
          || lastHud.diagramPhase !== latestTelemetry.diagramPhase
          || lastHud.secondaryValue !== latestTelemetry.secondaryValue) {
          setTelemetry(latestTelemetry);
          lastHud = latestTelemetry;
        }
      }
      return state.playing || moving;
    });
    redraw.current = loop.invalidate;
    nav.controls.addEventListener('change', loop.invalidate);

    return () => {
      nav.controls.removeEventListener('change', loop.invalidate);
      redraw.current = null;
      loop.dispose();
      resizeObs.disconnect();
      nav.dispose();
      container.replaceChildren();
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
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      maps.forEach((map) => map.dispose());
      controller.dispose();
      renderer.dispose();
      highlightFnRef.current = null;
      view.current = null;
      refreshLabels.current = null;
    };
  }, [config]);

  useEffect(() => {
    refreshLabels.current?.(tr);
  }, [tr, config]);

  const activeComp =
    config.components.find((c) => c.id === selectedCompId) ?? config.components[0];
  const activeMode = config.modes.find((m) => m.id === modeId) ?? config.modes[0];

  const unavailable = available !== null && !available.has(activeComp.id);

  const cycleAxis = () =>
    setCoilAxis((a) => (a === 'Z' ? 'X' : a === 'X' ? 'Y' : 'Z'));

  const quickTestLinks: { label: string; sceneId: string; modeId: string }[] = [
    { label: tr('RE 低频 30M–1G'), sceneId: 'chamber-3m', modeId: 're' },
    { label: tr('RE 高频 1–6G 喇叭'), sceneId: 'chamber-3m', modeId: 're-hf' },
    { label: tr('RS 辐射抗扰'), sceneId: 'chamber-3m', modeId: 'rs' },
    { label: tr('无线近场 28V/m'), sceneId: 'chamber-3m', modeId: 'prox' },
    { label: tr('ESD 静电放电'), sceneId: 'esd-bench', modeId: 'contact' },
    { label: tr('CE 传导发射'), sceneId: 'ce-power-bench', modeId: 'ce' },
    { label: tr('谐波 / 闪烁'), sceneId: 'ce-power-bench', modeId: 'power' },
    { label: tr('EFT 脉冲群'), sceneId: 'conducted-immunity-bench', modeId: 'eft' },
    { label: tr('Surge 浪涌'), sceneId: 'conducted-immunity-bench', modeId: 'surge' },
    { label: tr('CS 传导抗扰'), sceneId: 'conducted-immunity-bench', modeId: 'cs' },
    { label: tr('Dips 电压暂降'), sceneId: 'conducted-immunity-bench', modeId: 'dips' },
    { label: tr('PFMF 工频磁场'), sceneId: 'magnetic-lab', modeId: 'pfmf' },
    { label: tr('Ed4.1 近场磁场'), sceneId: 'magnetic-lab', modeId: 'prox-mag' },
  ];

  const partIndex = config.components.indexOf(activeComp);
  const stepPart = (step: number) => {
    const parts = config.components;
    setSelectedCompId(parts[(partIndex + step + parts.length) % parts.length].id);
  };
  const tierPicker = (prefix: string) => (
    <div className="lesson-picker" role="group" aria-label={tr("选择学习层级")}>
      {(['l1', 'l2', 'l3'] as const).map(t => (
        <button key={t} type="button" id={`${prefix}-tier-${t}`}
          aria-pressed={tier === t} onClick={() => setTier(t)}>
          {tr(TIER_META[t].short)}
        </button>
      ))}
    </div>
  );
  const jumpTo = (id: string) => {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  };

  return (
    <section ref={stageRef} aria-labelledby="lab-heading">
      <div className="section-header">
        <div>
          <h1 id="lab-heading">{tr("3D 互动 EMC 实验室（全 13 项覆盖）")}</h1>
          <details className="lab-intro">
            <summary>{tr("实验室导览")}</summary>
            <p className="section-desc">
              {tr("完整涵盖辐射低频/1–6 GHz 喇叭高频、辐射抗扰度、无线近场、静电放电、传导发射/谐波闪烁、脉冲群/浪涌/传导抗扰/电压暂降及工频/近场磁场。支持一键切换")}{' '}
              <strong>{tr("台式 ↔ 落地式")}</strong> {tr("布置与")} <strong>L1 → L2 → L3</strong> {tr("分层教学。")}
            </p>
          </details>
        </div>
      </div>

      {/* Quick 1-click directory of ALL EMC test items so nothing looks hidden */}
      <div className="quick-test-bar" role="group" aria-label={tr("全部 EMC 测试项目一键直达")}>
        <span className="quick-test-label">{tr("全部测试直达：")}</span>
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
        <div className="scene-pills" role="group" aria-label={tr("选择 3D 实验场景")}>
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
              {tr(sceneItem.shortTitle)}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Tabletop vs Floor-standing EUT Mount Toggle */}
          <div className="tier-selector" role="group" aria-label={tr("切换台式或落地式样品形态")}>
            <button
              type="button"
              id="lab-mount-tabletop"
              aria-pressed={eutMount === 'tabletop'}
              className={`tier-btn ${eutMount === 'tabletop' ? 'active' : ''}`}
              onClick={() => setEutMount('tabletop')}
              title={tr("台式/桌面医疗设备布置")}
            >
              <Monitor size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {tr("台式设备")}
            </button>
            <button
              type="button"
              id="lab-mount-floor"
              aria-pressed={eutMount === 'floor'}
              className={`tier-btn ${eutMount === 'floor' ? 'active' : ''}`}
              onClick={() => setEutMount('floor')}
              title={tr("落地式大型医疗机柜/推车布置")}
            >
              <Server size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {tr("落地式设备")}
            </button>
          </div>
        </div>
      </div>

      <div className="lab-grid">
        {/* Left: Interactive 3D Viewport */}
        <div className="lab-stage-card">
          <div className="lab-toolbar">
            <div className="mode-group" role="group" aria-label={tr("测试模式")}>
              {config.modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  id={`lab-mode-${m.id}`}
                  aria-pressed={m.id === modeId}
                  className={`mode-chip ${m.id === modeId ? 'active' : ''}`}
                  onClick={() => setModeId(m.id)}
                >
                  {tr(m.label)}
                </button>
              ))}
            </div>

            <div className="stage-actions">
              <label className="playback-rate">
                {tr("演示速度")}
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
                  title={tr("切换天线水平/垂直极化")}
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  {tr("极化：")}{polarization === 'H' ? tr('水平 H') : tr('垂直 V')}
                </button>
              )}
              {config.id === 'magnetic-lab' && modeId === 'pfmf' && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={cycleAxis}
                  title={tr("旋转工频磁场感应线圈 X/Y/Z 轴向")}
                >
                  <Compass size={14} aria-hidden="true" />
                  {tr("磁场轴向：")}{coilAxis} {tr("轴")}
                </button>
              )}
              <button
                type="button"
                className="icon-btn primary"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                {playing ? tr('暂停动画') : tr('播放动画')}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => view.current?.('home', activeComp.id)}
                title={tr("重置 3D 视角")}
              >
                <RotateCcw size={14} aria-hidden="true" />
                {tr("重置视角")}
              </button>
            </div>
          </div>

          <div id="lab-lesson" tabIndex={-1} className="lesson-bar">
            {tierPicker('lab')}
            <span>{tier === 'l3' && !effects ? tr('开启「场与路径」查看示意') : tr(TIER_META[tier].hint)}</span>
          </div>
          <div className="canvas-hud-top" role="group" aria-label={tr("当前演示参数")}>
            <div className="hud-pill">
              {tr(telemetry.primaryLabel)}<strong>{reading(telemetry.primaryValue)}</strong>
            </div>
            <div className="hud-pill">
              {tr(telemetry.secondaryLabel)}<strong>{reading(telemetry.secondaryValue)}</strong>
            </div>
          </div>
          <div className="canvas-viewport">
            {webglError ? (
              <div style={{ padding: '2rem', color: 'var(--ink-secondary)' }}>{tr(webglError)}</div>
            ) : (
              <div ref={containerRef} className="lab-render" />
            )}
          </div>
          <div className="diagram-controls">
            <button type="button" aria-pressed={effects} onClick={() => setEffects(value => !value)}>
              {tr("场与路径")} <span>{effects ? tr('已开启') : tr('已关闭')}</span>
            </button>
            <div className="diagram-key" role="group" aria-label={tr("场与路径图例")}>
              {effects ? <>
                {diagramKey(modeId, tier === 'l3', telemetry.diagramPhase).map((label, i) =>
                  label && <span key={label} className={['outbound', 'returning', 'sample'][i]}>{tr(label)}</span>)}
                <small>{tr("慢放示意 · 非实测时序或场强")}</small>
              </> : <small>{tr("路径已隐藏 · 点左侧按钮恢复")}</small>}
            </div>
          </div>
          <div className="camera-actions" role="group" aria-label={tr("镜头操作")}>
            <button type="button" className="focus-part" disabled={unavailable}
              onClick={() => view.current?.('focus', activeComp.id)}>
              <Focus size={17} aria-hidden="true" />
              <span>{unavailable ? tr('当前布置未显示') : tr('聚焦')} · {tr(activeComp.name).split(/[（(]/)[0].trim()}</span>
            </button>
            <button type="button" className="lesson-jump" onClick={() => jumpTo('lab-notes')}>{tr("解说 ↓")}</button>
            <button type="button" aria-label={tr("缩小视图")} onClick={() => view.current?.('out', activeComp.id)}>
              <Minus size={18} aria-hidden="true" />
            </button>
            <button type="button" aria-label={tr("放大视图")} onClick={() => view.current?.('in', activeComp.id)}>
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="canvas-hud-bottom">
            <div className="hud-pill">{tr("拖动旋转 · 双指或滚轮缩放 · 点选设备")}</div>
          </div>

          <div className="component-quick-strip" aria-label={tr("点击切换场景组件解说")}>
            {config.components.map((comp) => (
              <button
                key={comp.id}
                type="button"
                aria-pressed={comp.id === activeComp.id}
                className={`hotspot-chip ${comp.id === activeComp.id ? 'active' : ''}`}
                onClick={() => setSelectedCompId(comp.id)}
              >
                {tr(comp.name).split(/[（(]/)[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Tiered Educational Inspector */}
        <aside id="lab-notes" tabIndex={-1} className="lab-inspector" aria-label={tr("当前组件与标准布置解说")}>
          <div>
            <div className="part-nav">
              <button type="button" aria-label={tr("上一个组件")} onClick={() => stepPart(-1)}><ChevronLeft size={18} /></button>
              <span>{tr("组件")} {partIndex + 1} / {config.components.length}</span>
              <button type="button" aria-label={tr("下一个组件")} onClick={() => stepPart(1)}><ChevronRight size={18} /></button>
              <button type="button" className="lesson-jump" onClick={() => jumpTo('lab-lesson')}>{tr("↑ 回到场景")}</button>
            </div>
            <div className="inspector-head">
              <span className="badge badge-neutral">{tr(activeComp.tag)}</span>
              <span
                className={`badge ${
                  activeComp.reviewStatus === 'verified' ? 'badge-verified' : 'badge-draft'
                }`}
              >
                {activeComp.reviewStatus === 'verified' ? (
                  <>
                    <CheckCircle2 size={12} aria-hidden="true" /> {tr("已核对原文")}
                  </>
                ) : (
                  <>
                    <Clock size={12} aria-hidden="true" /> {tr("待核原版")}
                  </>
                )}
              </span>
            </div>
            <h2 key={activeComp.id} aria-live="polite" className="inspector-title">{tr(activeComp.name)}</h2>
            {unavailable && <div className="part-note">{tr("当前布置未显示此组件，仍可阅读解说。")}</div>}
          </div>

          <div>
            {tierPicker('notes')}
            <div className="tier-callout" aria-live="polite" aria-atomic="true">
              <span className="tier-callout-label">{tr(TIER_META[tier].label)}</span>
              <div>{tr(activeComp.levels[tier])}</div>
              <div className="dimension-clause">{tr(activeComp.clause)}</div>
            </div>
          </div>

          <div className="mode-summary">
            <strong>{tr(activeMode.badge)} {tr("· 模式说明")}</strong>
            {tr(activeMode.summary)}
          </div>

          <details className="lesson-dimensions" key={tier} open={tier === 'l2'}>
            <summary>
              <Ruler size={16} aria-hidden="true" /> {tr("布线与距离尺寸（")}{config.dimensions.length} {tr("项）")}
            </summary>
            <div className="dimension-list">
              {config.dimensions.map((d) => (
                <div key={d.id} className="dimension-row">
                  <strong>{tr(d.label)}</strong>
                  <p>{tr(d.detail)}</p>
                  <span className="dimension-clause">{tr(d.clause)}</span>
                </div>
              ))}
            </div>
          </details>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {config.relatedTestIds.map((tid) => (
              <button
                key={tid}
                type="button"
                className="icon-btn"
                onClick={() => onOpenTestItem(tid)}
              >
                {tr("查看「")}{tid.toUpperCase()}{tr("」限值与例外规则 →")}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
