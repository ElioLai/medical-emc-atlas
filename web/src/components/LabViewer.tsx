import { TestDirectory } from './TestDirectory';
import { useActiveShortcut } from './useActiveShortcut';
import { useLocale } from '../i18n/locale';
import { useStudyChoice } from '../useStudyChoice';
import { createRenderLoop } from './labs/renderLoop';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createLabCamera, type ViewAction } from './labs/labCamera';
import { createCallouts } from './labs/callouts';
import {
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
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
  activeModeId: string | null;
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
  activeModeId,
  onSelectScene,
  onOpenTestItem,
}: LabViewerProps) {
  const { tr, english } = useLocale();
  const config = LAB_SCENE_MAP.get(activeSceneId) ?? LAB_SCENES[0];
  const activeMode = config.modes.find(m => m.id === activeModeId) ?? config.modes[0];
  const modeId = activeMode.id;
  const [showTests, setShowTests] = useStudyChoice('tests-open', true, [true, false]);
  const [showNotes, setShowNotes] = useStudyChoice('notes-open', true, [true, false]);
  const [immersive, setImmersive] = useState(false);
  const expandButton = useRef<HTMLButtonElement>(null);
  const returnScroll = useRef<number | null>(null);
  const testsLabel = showTests ? tr('收起测试目录') : tr('显示测试目录');
  const notesLabel = showNotes ? tr('收起组件解说') : tr('显示组件解说');
  const expandLabel = immersive ? tr('退出大图') : tr('放大实验场景');

  useLayoutEffect(() => {
    if (!immersive && returnScroll.current !== null) {
      window.scrollTo(0, returnScroll.current);
      returnScroll.current = null;
    }
  }, [immersive]);

  useEffect(() => {
    if (!immersive) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setImmersive(false);
      expandButton.current?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [immersive]);
  const [tier, setTier] = useStudyChoice<DifficultyTier>('tier', 'l1', ['l1', 'l2', 'l3']);
  const [eutMount, setEutMount] = useStudyChoice<EutMount>('mount', 'tabletop', ['tabletop', 'floor']);
  const [coilAxis, setCoilAxis] = useStudyChoice<'X' | 'Y' | 'Z'>('axis', 'Z', ['X', 'Y', 'Z']);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [rate, setRate] = useStudyChoice<number>('speed', reduced ? 0.5 : 1, [0.25, 0.5, 0.75, 1]);
  const [playing, setPlaying] = useStudyChoice(reduced ? 'reduced-play' : 'play', !reduced, [true, false]);
  const [effects, setEffects] = useStudyChoice('paths', true, [true, false]);
  const [polarization, setPolarization] = useStudyChoice<'H' | 'V'>('polarization', 'H', ['H', 'V']);
  const [selectedCompId, setSelectedCompId] = useStudyChoice(
    'part.' + config.id, config.components[0].id, config.components.map(part => part.id)
  );
  const [available, setAvailable] = useState<Set<string> | null>(null);
  const [telemetry, setTelemetry] = useState<LabTelemetry>({
    primaryLabel: tr('状态'),
    primaryValue: tr('运行中'),
    secondaryLabel: tr('参数'),
    secondaryValue: '--',
  });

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

  const partsRef = useActiveShortcut(selectedCompId);

  const refreshLabels = useRef<((translate: typeof tr) => void) | null>(null);

  // Mount & animate Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const builder = SCENE_BUILDERS[config.id];
    if (!builder) return;

    let renderer: THREE.WebGLRenderer;
    const showFallback = () => { container.hidden = true; };
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      showFallback();
      return;
    }
    container.hidden = false;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;
    // Bound the drawing buffer on high-DPI displays, including expanded view.
    // The DOM labels and controls stay at the screen's native resolution.
    const sizeCanvas = (w: number, h: number) => {
      const cap = Math.sqrt((2560 * 1440) / (w * h));
      const ratio = Math.min(window.devicePixelRatio, w < 600 ? 1.5 : 2, cap);
      // Set both in one pass to avoid allocating the previous size at the new ratio.
      renderer.setDrawingBufferSize(w, h, ratio);
    };
    sizeCanvas(width, height);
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

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        nav.resize();
        labels.resize(w, h);
        sizeCanvas(w, h);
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
    // Mobile browsers can discard a background app's graphics context.
    // Three restores GPU resources; wake paused scenes for one redraw too.
    const resume = () => {
      container.hidden = false;
      loop.invalidate();
    };
    renderer.domElement.addEventListener('webglcontextlost', showFallback);
    renderer.domElement.addEventListener('webglcontextrestored', resume);

    return () => {
      renderer.domElement.removeEventListener('webglcontextlost', showFallback);
      renderer.domElement.removeEventListener('webglcontextrestored', resume);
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
  }, [config, setSelectedCompId]);

  useEffect(() => {
    highlightFnRef.current?.(selectedCompId);
    redraw.current?.();
  }, [selectedCompId]);

  useEffect(() => {
    refreshLabels.current?.(tr);
  }, [tr, config]);

  const activeComp =
    config.components.find((c) => c.id === selectedCompId) ?? config.components[0];
  const componentName = tr(activeComp.name);
  // Keep a trailing model or dimension together when the heading wraps.
  const qualifier = componentName.match(/^([^（(]+)([（(][^（）()]+[）)])$/u);

  const unavailable = available !== null && !available.has(activeComp.id);

  const cycleAxis = () =>
    setCoilAxis((a) => (a === 'Z' ? 'X' : a === 'X' ? 'Y' : 'Z'));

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
    <section aria-labelledby="lab-heading">
      <h1 id="lab-heading" className="visually-hidden">{tr("3D 互动 EMC 实验室（全 13 项覆盖）")}</h1>
      <div className="lab-grid" data-tests={showTests} data-notes={showNotes} data-immersive={immersive}>
        <TestDirectory activeScene={config.id} activeMode={modeId} onSelectScene={onSelectScene} />

        <div className="lab-stage-card" id="lab-lesson" tabIndex={-1}>
          <div className="lab-toolbar">
            <button type="button" className="tool-button toggle-tests" aria-controls="test-directory"
              aria-expanded={showTests} aria-label={testsLabel} title={testsLabel} onClick={() => setShowTests(v => !v)}>
              <PanelLeft size={19} aria-hidden="true" />
            </button>
            <div className="current-mode">
              <span>{tr(config.shortTitle)}</span>
              <h2>{tr(activeMode.label)}</h2>
            </div>
            <div className="tier-selector" role="group" aria-label={tr("切换台式或落地式样品形态")}>
              <button
                type="button"
                id="lab-mount-tabletop"
                aria-pressed={eutMount === 'tabletop'}
                className={`tier-btn ${eutMount === 'tabletop' ? 'active' : ''}`}
                onClick={() => setEutMount('tabletop')}
                title={tr("台式/桌面医疗设备布置")}
              >
                <Monitor size={15} aria-hidden="true" />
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
                <Server size={15} aria-hidden="true" />
                {tr("落地式设备")}
              </button>
            </div>
            <button type="button" className="tool-button toggle-view" ref={expandButton} aria-pressed={immersive}
              aria-label={expandLabel} title={expandLabel} onClick={() => {
                if (!immersive) returnScroll.current = window.scrollY;
                setImmersive(!immersive);
              }}>
              {immersive ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
            </button>
            <button type="button" className="tool-button toggle-notes" aria-controls="lab-notes"
              aria-expanded={showNotes} aria-label={notesLabel} title={notesLabel} onClick={() => setShowNotes(v => !v)}>
              <PanelRight size={19} aria-hidden="true" />
            </button>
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
            <div ref={containerRef} className="lab-render" />
            <div className="lab-fallback" role="status">
              {tr('当前浏览器环境暂不支持 WebGL 3D 渲染，您仍可点击下方组件标签阅读全部标准布局与原理说明。')}
            </div>
          </div>
          <div className="stage-actions">
            <label className="playback-rate">
              <span className="action-context">{tr("演示速度")}</span>
              <select aria-label={tr('演示速度')} value={rate} onChange={(event) => setRate(Number(event.target.value))}>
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
                aria-label={tr('极化：') + (polarization === 'H' ? tr('水平 H') : tr('垂直 V'))}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                <span className="action-context">{tr("极化：")}</span>{polarization === 'H' ? tr('水平 H') : tr('垂直 V')}
              </button>
            )}
            {config.id === 'magnetic-lab' && modeId === 'pfmf' && (
              <button
                type="button"
                className="icon-btn"
                onClick={cycleAxis}
                title={tr("旋转工频磁场感应线圈 X/Y/Z 轴向")}
                aria-label={tr('磁场轴向：') + coilAxis + ' ' + tr('轴')}
              >
                <Compass size={14} aria-hidden="true" />
                <span className="action-context">{tr("磁场轴向：")}</span>{coilAxis} {tr("轴")}
              </button>
            )}
            <button
              type="button"
              className="icon-btn primary"
              aria-label={playing ? tr('暂停动画') : tr('播放动画')}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? tr('暂停动画') : tr('播放动画')}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => view.current?.('home', activeComp.id)}
              title={tr("重置 3D 视角")}
              aria-label={tr('重置视角')}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span className="reset-label">{tr("重置视角")}</span>
            </button>
          </div>
          <div className="lesson-bar">
            {tierPicker('lab')}
            <button type="button" className="lesson-jump" onClick={() => jumpTo('lab-notes')}>{tr("解说 ↓")}</button>
            <span>{tier === 'l3' && !effects ? tr('开启「场与路径」查看示意') : tr(TIER_META[tier].hint)}</span>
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
              <span>{unavailable ? tr('当前布置未显示') : tr('聚焦')} · {componentName.split(/[（(]/)[0].trim()}</span>
            </button>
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

          <div ref={partsRef} className="component-quick-strip" aria-label={tr("点击切换场景组件解说")}>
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
              <strong>{tr('组件解说')}</strong>
              <button type="button" aria-label={tr("上一个组件")} onClick={() => stepPart(-1)}><ChevronLeft size={18} /></button>
              <span>{partIndex + 1} / {config.components.length}</span>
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
            <h2 aria-live="polite" className="inspector-title">
              {qualifier ? <>{qualifier[1]}<span>{qualifier[2]}</span></> : componentName}
            </h2>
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

          <details className="mode-summary" open>
            <summary>{tr(activeMode.badge)} <span className="visually-hidden">{tr("· 模式说明")}</span></summary>
            {tr(activeMode.summary)}
          </details>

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

          <div className="rule-links">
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
