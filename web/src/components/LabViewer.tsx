import { HandDetail } from './hand/HandDetail';
import { type HandOptions, isHandMode } from './hand/rules';
import { shareCanvas, type BorrowCanvas } from './hand/sharedCanvas';
import { LabReadings } from './LabReadings';
import { TestDirectory } from './TestDirectory';
import { LabPanel, type Panel } from './LabPanel';
import { useLocale } from '../i18n/locale';
import { useStudyChoice } from '../useStudyChoice';
import { createRenderLoop } from './labs/renderLoop';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createLabCamera, type ViewAction } from './labs/labCamera';
import { createCallouts } from './labs/callouts';
import {
  ArrowLeft,
  Hand,
  Maximize2,
  Minimize2,
  List,
  BookOpen,
  Box,
  ChevronDown,
  Focus,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Ruler,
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

// Panel layout belongs to the current visit, independently of saved study choices.
function useLabPanels() {
  const [narrow] = useState(() => matchMedia('(max-width: 980px), (max-height: 510px)'));
  const [compact, setCompact] = useState(narrow.matches);
  const [open, setOpen] = useState<Panel[]>([]);
  useEffect(() => {
    const resize = () => {
      setCompact(narrow.matches);
      setOpen([]);
    };
    narrow.addEventListener('change', resize);
    return () => narrow.removeEventListener('change', resize);
  }, [narrow]);

  const toggle = useCallback((panel: Panel) => {
    setOpen(previous => previous.includes(panel) ? previous.filter(id => id !== panel)
      : compact ? [panel] : [...previous, panel]);
  }, [compact]);
  return { compact, open, toggle };
}

export function LabViewer(props: LabViewerProps) {
  const panels = useLabPanels();
  const [detail, setDetail] = useState(false);
  const [handOptions, changeHandOptions] = useState<HandOptions>({ role: 'both', std: 'yy', contact: 'foil' });
  return <LabScene key={props.activeSceneId} {...props} {...panels} detail={detail} setDetail={setDetail}
    handOptions={handOptions} changeHandOptions={changeHandOptions} />;
}

function LabScene({
  activeSceneId,
  activeModeId,
  onSelectScene,
  onOpenTestItem,
  compact,
  open,
  toggle,
  detail, setDetail, handOptions, changeHandOptions,
}: LabViewerProps & ReturnType<typeof useLabPanels> & {
  detail: boolean;
  setDetail: (value: boolean) => void;
  handOptions: HandOptions;
  changeHandOptions: (value: HandOptions) => void;
}) {
  const { tr, english } = useLocale();
  const config = LAB_SCENE_MAP.get(activeSceneId) ?? LAB_SCENES[0];
  const activeMode = config.modes.find(m => m.id === activeModeId) ?? config.modes[0];
  const modeId = activeMode.id;
  const [immersive, setImmersive] = useState(false);
  const hand = detail && isHandMode(modeId);
  const handLabel = english ? 'Artificial hand' : '模拟手接线';
  const backLabel = english ? 'Back to setup' : '返回试验布置';
  const borrow = useRef<BorrowCanvas | null>(null);
  const viewHand = useCallback((value: boolean) => {
    if (value && compact && open.includes('lab-notes')) toggle('lab-notes');
    setDetail(value);
    requestAnimationFrame(() => {
      document.getElementById(value ? 'hand-back' : 'open-hand')?.focus({ preventScroll: true });
    });
  }, [compact, open, toggle, setDetail]);
  const showTests = !immersive && open.includes('test-directory');
  const showNotes = !hand && !immersive && open.includes('lab-notes');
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
    if (!hand && !immersive && (!open.length || compact)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (hand && showTests) {
        toggle('test-directory');
      } else if (hand && !immersive) {
        viewHand(false);
      } else if (immersive) {
        setImmersive(false);
        expandButton.current?.focus({ preventScroll: true });
      } else {
        const panel = open[open.length - 1];
        toggle(panel);
        document.querySelector<HTMLButtonElement>(`button[aria-controls="${panel}"]`)?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [immersive, open, compact, toggle, hand, showTests, viewHand]);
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
  // A sheet covers the lab on small screens. Freeze only the demo clock underneath it.
  const animate = playing && !hand && !(compact && open.length);
  const readings = useRef<((value: LabTelemetry) => void) | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const stateRef = useRef({ modeId, tier, playing: animate, polarization, eutMount, coilAxis, effects, rate, showNotes });
  useEffect(() => {
    stateRef.current = { modeId, tier, playing: animate, polarization, eutMount, coilAxis, effects, rate, showNotes };
    redraw.current?.();
  }, [modeId, tier, animate, polarization, eutMount, coilAxis, effects, rate, showNotes]);

  const highlightFnRef = useRef<((id: string | null) => void) | null>(null);
  const view = useRef<((action: ViewAction, id: string) => void) | null>(null);

  const refreshLabels = useRef<((translate: typeof tr) => void) | null>(null);

  // Make the canvas available to the detail view on first mount as well.
  useLayoutEffect(() => {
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
      // Small screens draw at most two device pixels per CSS pixel in area.
      const cap = Math.sqrt((1920 * 1080) / (w * h));
      const ratio = Math.min(window.devicePixelRatio, w < 600 ? Math.SQRT2 : 2, cap);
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
    borrow.current = shareCanvas(renderer, nav.controls, () => redraw.current?.());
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
      if (renderer.domElement.parentNode !== container) return;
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
      if (renderer.domElement.parentNode !== container) return false;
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
      const openedNotes = state.showNotes && !previous?.showNotes;
      previous = state;
      const moving = nav.update(dt);
      renderer.render(scene, camera);
      labels.update(camera);

      hudAccum += dt;
      if (state.showNotes && (openedNotes || hudAccum >= 0.16 || !state.playing || setupChanged)) {
        hudAccum = 0;
        if (openedNotes || !lastHud || lastHud.primaryLabel !== latestTelemetry.primaryLabel
          || lastHud.primaryValue !== latestTelemetry.primaryValue
          || lastHud.secondaryLabel !== latestTelemetry.secondaryLabel
          || lastHud.diagramPhase !== latestTelemetry.diagramPhase
          || lastHud.secondaryValue !== latestTelemetry.secondaryValue) {
          readings.current?.(latestTelemetry);
          lastHud = latestTelemetry;
        }
      }
      return state.playing || moving;
    });
    redraw.current = loop.invalidate;
    nav.controls.addEventListener('change', loop.cameraChanged);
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
      nav.controls.removeEventListener('change', loop.cameraChanged);
      borrow.current = null;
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
        <button key={t} type="button" id={`${prefix}-tier-${t}`} title={tr(TIER_META[t].hint)}
          aria-pressed={tier === t} onClick={() => setTier(t)}>
          {tr(TIER_META[t].short)}
        </button>
      ))}
    </div>
  );
  const modeLabel = tr(activeMode.label);
  const modeTitle = modeLabel.match(/^(.+?)\s*[（(]([^（）()]+)[）)]$/u);
  const polarLabel = polarization === 'H' ? tr('水平 H') : tr('垂直 V');
  const playLabel = playing ? tr('暂停动画') : tr('播放动画');
  const focusLabel = unavailable ? tr('当前布置未显示') : tr('聚焦') + ' · ' + componentName;
  const focusPart = () => {
    view.current?.('focus', activeComp.id);
    if (compact && showNotes) toggle('lab-notes');
  };
  const partPicker = (
    <div className="part-nav">
      <label className="part-current" title={componentName}>
        <Box size={21} aria-hidden="true" />
        <span>{componentName.split(/[（(]/)[0].trim()}</span>
        <ChevronDown size={15} aria-hidden="true" />
        <select aria-label={tr('选择组件')} value={activeComp.id} onChange={event => setSelectedCompId(event.target.value)}>
          {config.components.map(comp => <option key={comp.id} value={comp.id}>{tr(comp.name)}</option>)}
        </select>
      </label>
      <button type="button" className="tool-button" aria-label={tr("上一个组件")} onClick={() => stepPart(-1)}><ChevronLeft size={19} /></button>
      <span className="part-count">{partIndex + 1} / {config.components.length}</span>
      <button type="button" className="tool-button" aria-label={tr("下一个组件")} onClick={() => stepPart(1)}><ChevronRight size={19} /></button>
    </div>
  );

  return (
    <section className="lab-grid" aria-labelledby="lab-heading" data-immersive={immersive} data-hand={hand}>
      <div className="lab-toolbar">
        <button type="button" className="directory-toggle toggle-tests" aria-expanded={showTests}
          aria-controls={showTests ? 'test-directory' : undefined} aria-haspopup={compact ? 'dialog' : undefined}
          aria-label={testsLabel} title={testsLabel} onClick={() => toggle('test-directory')}>
          <List size={21} aria-hidden="true" />
          <span className="lab-long">{tr('测试目录')}</span><span className="lab-short">{tr('目录')}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        <div className="current-mode">
          <h1 id="lab-heading">{modeTitle ? modeTitle[1] : modeLabel}</h1>
          <span>{modeTitle ? modeTitle[2] : tr(config.shortTitle)}</span>
        </div>
        {hand ? <button type="button" className="hand-back" id="hand-back" onClick={() => viewHand(false)}>
          <ArrowLeft size={18} aria-hidden="true" />{backLabel}
        </button> : <div className="tier-selector" role="group" aria-label={tr("切换台式或落地式样品形态")}>
          <button type="button" id="lab-mount-tabletop" aria-pressed={eutMount === 'tabletop'}
            onClick={() => setEutMount('tabletop')} title={tr("台式/桌面医疗设备布置")}>
            {tr("台式设备")}
          </button>
          <button type="button" id="lab-mount-floor" aria-pressed={eutMount === 'floor'}
            onClick={() => setEutMount('floor')} title={tr("落地式大型医疗机柜/推车布置")}>
            {tr("落地式设备")}
          </button>
        </div>}
        <button type="button" className="tool-button toggle-view" ref={expandButton} aria-pressed={immersive}
          aria-label={expandLabel} title={expandLabel} onClick={() => {
            if (!immersive) returnScroll.current = window.scrollY;
            setImmersive(!immersive);
          }}>
          {immersive ? <Minimize2 size={22} aria-hidden="true" /> : <Maximize2 size={22} aria-hidden="true" />}
        </button>
      </div>

      <div className="lab-body">
        {showTests && (
          <LabPanel id="test-directory" title={tr('测试目录')} compact={compact} close={() => toggle('test-directory')}>
            <TestDirectory activeScene={config.id} activeMode={modeId} onSelectScene={(scene, mode) => {
              if (compact) toggle('test-directory');
              if (!isHandMode(mode)) setDetail(false);
              onSelectScene(scene, mode);
            }} />
          </LabPanel>
        )}
        <div className="lab-stage-card" inert={hand}>
          <div className="canvas-viewport">
            <div ref={containerRef} className="lab-render" role="group" aria-label={tr("拖动旋转 · 双指或滚轮缩放 · 点选设备")} />
            <div className="lab-fallback" role="status">
              {tr('此浏览器无法显示 3D 场景。请在下方选取组件，打开解说查看布置、尺寸与原理。')}
            </div>
          </div>
          <div className="stage-actions" role="group" aria-label={tr("场景与播放控制")}>
            <button type="button" className="primary" aria-label={playLabel} title={playLabel}
              onClick={() => setPlaying(p => !p)}>
              {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
            </button>
            <label className="playback-rate" title={tr('演示速度')}>
              <select aria-label={tr('演示速度')} value={rate} onChange={event => setRate(Number(event.target.value))}>
                {[0.25, 0.5, 0.75, 1].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </label>
            {isHandMode(modeId) && <button id="open-hand" type="button" className="hand-entry"
              aria-label={handLabel} title={handLabel} onClick={() => viewHand(true)}>
              <Hand size={18} aria-hidden="true" /><span className="lab-long">{handLabel}</span>
              <span className="lab-short">{english ? 'Hand' : '模拟手'}</span>
            </button>}
            {config.id === 'chamber-3m' && (
              <button type="button" className="adjust-scene"
                onClick={() => setPolarization(p => (p === 'H' ? 'V' : 'H'))}
                title={tr("切换天线水平/垂直极化")} aria-label={tr('极化：') + polarLabel}>
                <SlidersHorizontal size={18} aria-hidden="true" />
                <span>{polarLabel}</span>
              </button>
            )}
            {modeId === 'pfmf' && (
              <button type="button" className="adjust-scene"
                onClick={cycleAxis} title={tr("旋转工频磁场感应线圈 X/Y/Z 轴向")}
                aria-label={tr('磁场轴向：') + coilAxis + ' ' + tr('轴')}>
                <Compass size={18} aria-hidden="true" /> {coilAxis} {tr("轴")}
              </button>
            )}
            <button type="button" className="reset-view" title={tr("重置 3D 视角")} aria-label={tr('重置视角')}
              onClick={() => view.current?.('home', activeComp.id)}>
              <RotateCcw size={20} aria-hidden="true" />
            </button>
            <button type="button" className="zoom" aria-label={tr("缩小视图")} title={tr("缩小视图")}
              onClick={() => view.current?.('out', activeComp.id)}>
              <Minus size={19} aria-hidden="true" />
            </button>
            <button type="button" className="zoom" aria-label={tr("放大视图")} title={tr("放大视图")}
              onClick={() => view.current?.('in', activeComp.id)}>
              <Plus size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
        {hand && <HandDetail key={modeId} mode={modeId} canvas={borrow} compact={compact} immersive={immersive}
          options={handOptions} changeOptions={changeHandOptions} />}
        {showNotes && (
          <LabPanel id="lab-notes" title={tr('组件解说')} compact={compact}
            topic={activeComp.id + modeId + tier} close={() => toggle('lab-notes')}>
            <div className="lab-inspector">
              {compact && partPicker}
              <div>
                <div className="inspector-head">
                  <span className="badge badge-neutral">{tr(activeComp.tag)}</span>
                  {activeComp.reviewStatus === 'verified' ? (
                    <span className="badge badge-verified"><CheckCircle2 size={12} /> {tr("已核对原文")}</span>
                  ) : (
                    <span className="badge badge-draft"><Clock size={12} /> {tr("待核原版")}</span>
                  )}
                </div>
                <div className="part-title">
                  <h3 aria-live="polite" className="inspector-title">
                    {qualifier ? <>{qualifier[1]}<span>{qualifier[2]}</span></> : componentName}
                  </h3>
                  <button type="button" className="tool-button focus-part" disabled={unavailable}
                    title={focusLabel} aria-label={focusLabel} onClick={focusPart}>
                    <Focus size={19} aria-hidden="true" />
                  </button>
                </div>
                {unavailable && <div className="part-note">{tr("当前布置未显示此组件，仍可阅读解说。")}</div>}
              </div>
              {compact && tierPicker('notes')}
              <div className="tier-callout" aria-live="polite" aria-atomic="true">
                <span className="tier-callout-label">{tr(TIER_META[tier].label)}</span>
                <div>{tr(activeComp.levels[tier])}</div>
                <div className="dimension-clause">{tr(activeComp.clause)}</div>
              </div>

              {isHandMode(modeId) && activeComp.id.endsWith('eut') && (
                <button type="button" className="hand-note" onClick={() => viewHand(true)}>
                  <Hand size={18} aria-hidden="true" />{handLabel}<ChevronRight size={16} aria-hidden="true" />
                </button>
              )}
              <LabReadings ref={readings} modeId={modeId} detail={tier === 'l3'} effects={effects}
                onToggle={() => setEffects(value => !value)} />

              <details className="mode-summary" key={modeId}>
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
            </div>
          </LabPanel>
        )}
      </div>

      {!hand && <div className="lesson-bar">
        {partPicker}
        {tierPicker('lab')}
        <button type="button" className="toggle-notes" aria-expanded={showNotes}
          aria-controls={showNotes ? 'lab-notes' : undefined} aria-haspopup={compact ? 'dialog' : undefined}
          aria-label={notesLabel} title={notesLabel} onClick={() => toggle('lab-notes')}>
          <BookOpen size={21} aria-hidden="true" />
          <span className="lab-long">{tr('组件解说')}</span><span className="lab-short">{tr('解说')}</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>}
    </section>
  );
}
