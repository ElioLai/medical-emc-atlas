import { Reader } from './study/Reader';
import { Track } from './study/Track';
import { attachPins } from './study/pins';
import { startTime, benchMode, isMode, partList, partName, pick, tests, type PartId, type Mode } from './study/model';
import { topics } from './study/topics';
import { examplePort, symptoms, type Symptom } from './eft/troubleshoot';
import { EftLesson, EftTrack } from './eft/EftLesson';
import { lesson, order, type Depth, type Part, type Route } from './eft/lesson';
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
import { lanBench } from '../data/ceLan';
import { buildCeLan } from './labs/buildCeLan';
import { LanWiring } from './lan/LanWiring';
import type { DifficultyTier } from '../types/emc';
import { SCENE_BUILDERS } from './labs/sceneRegistry';
import { type EutMount, type LabTelemetry } from './labs/sceneTypes';

interface LabViewerProps {
  initialNotes: boolean;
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
function useLabPanels(initialNotes: boolean) {
  const [narrow] = useState(() => matchMedia('(max-width: 980px), (max-height: 510px)'));
  const [compact, setCompact] = useState(narrow.matches);
  const [open, setOpen] = useState<Panel[]>(initialNotes ? ['lab-notes'] : []);
  useEffect(() => {
    const resize = () => {
      setCompact(narrow.matches);
      setOpen(previous=>previous.includes('lab-notes')?['lab-notes']:[]);
    };
    narrow.addEventListener('change', resize);
    return () => narrow.removeEventListener('change', resize);
  }, [narrow]);

  const toggle = useCallback((panel: Panel) => {
    setOpen(previous => {
      if (previous.includes(panel)) return previous.filter(id => id !== panel);
      // A compact directory temporarily covers an already open reader.
      // Selecting a test from the clean animation must never summon notes.
      if (compact && panel !== 'test-directory') return [panel];
      return [...previous, panel];
    });
  }, [compact]);
  return { compact, open, toggle };
}

export function LabViewer(props: LabViewerProps) {
  const panels = useLabPanels(props.initialNotes);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(!reduced);
  const [detail, setDetail] = useState(false);
  const [handOptions, changeHandOptions] = useState<HandOptions>({ role: 'both', std: 'yy', contact: 'foil' });
  const layout = props.activeSceneId === lanBench.id && props.activeModeId === 'ce-lan'
    ? 'ce-lan' : props.activeSceneId;
  return <LabScene key={layout} {...props} {...panels} detail={detail} setDetail={setDetail}
    handOptions={handOptions} changeHandOptions={changeHandOptions}
    playing={playing} setPlaying={setPlaying} reduced={reduced} />;
}

function LabScene({
  activeSceneId,
  activeModeId,
  onSelectScene,
  onOpenTestItem,
  compact,
  open,
  toggle,
  detail, setDetail, handOptions, changeHandOptions, reduced, playing, setPlaying,
}: LabViewerProps & ReturnType<typeof useLabPanels> & {
  reduced: boolean;
  playing: boolean;
  setPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  detail: boolean;
  setDetail: (value: boolean) => void;
  handOptions: HandOptions;
  changeHandOptions: (value: HandOptions) => void;
}) {
  const { tr, english } = useLocale();
  const lan = activeSceneId === lanBench.id && activeModeId === 'ce-lan';
  const config = lan ? lanBench : LAB_SCENE_MAP.get(activeSceneId) ?? LAB_SCENES[0];
  const activeMode = config.modes.find(m => m.id === benchMode(activeModeId)) ?? config.modes[0];
  const modeId = activeMode.id;
  // Older visits used one shared power mode. The two readings keep the same bench.
  const section = modeId === 'power' ? (activeModeId === 'flicker' ? 'flicker' : 'harmonics') : modeId;
  const studyMode = isMode(section) ? section : undefined;
  const L = pick(english);
  const [immersive, setImmersive] = useState(false);
  const hand = detail && isHandMode(modeId);
  const handLabel = english ? 'Artificial hand' : '模拟手接线';
  const backLabel = english ? 'Back to setup' : '返回试验布置';
  const borrow = useRef<BorrowCanvas | null>(null);
  const viewHand = useCallback((value: boolean) => {
    if (value && compact && open.includes('test-directory')) toggle('test-directory');
    if (value && compact && open.includes('lab-notes') && document.querySelector('#lab-notes.lab-sheet')) toggle('lab-notes');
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
  const [level, setLevel] = useStudyChoice<DifficultyTier | 'l4'>('tier', 'l3', ['l1', 'l2', 'l3', 'l4']);
  const tier = level === 'l4' ? 'l3' : level;
  // Saved lessons never cover the initial animation. Explicit L2 selection
  // still works as a ruler toggle without covering the scene on phones.
  const [rulers, setRulers] = useState(false);
  const sceneTier: DifficultyTier = showNotes ? tier : rulers && level === 'l2' ? 'l2' : 'l1';
  const [eutMount, setEutMount] = useStudyChoice<EutMount>('mount', 'tabletop', ['tabletop', 'floor']);
  const [coilAxis, setCoilAxis] = useStudyChoice<'X' | 'Y' | 'Z'>('axis', 'Z', ['X', 'Y', 'Z']);
  const [rate, setRate] = useStudyChoice<number>('speed', reduced ? 0.5 : 1, [0.25, 0.5, 0.75, 1]);
  const [effects, setEffects] = useStudyChoice('paths', true, [true, false]);
  const [polarization, setPolarization] = useStudyChoice<'H' | 'V'>('polarization', 'H', ['H', 'V']);
  const [selectedCompId, setSelectedCompId] = useStudyChoice(
    'part.' + (lan ? 'ce-lan' : config.id), modeId === 'eft' ? 'ci-cdn' : studyMode ? partList(studyMode,eutMount)[0] : config.components[0].id, config.components.map(part => part.id)
  );
  const [symptom, setSymptom] = useStudyChoice<Symptom>('eft-symptom','reset', symptoms);
  const [depth, setDepth] = useStudyChoice<Depth>('depth','intro',['intro','physics','sources']);
  const [expanded, expand] = useState(false);
  const [route, setRoute] = useStudyChoice<Route>('eft-route', selectedCompId === 'ci-clamp' ? 'signal' : selectedCompId === 'ci-cdn' ? 'power' : 'auto', ['power','signal','auto']);
  const [replay, setReplay] = useState(0);
  const [webgl, setWebgl] = useState(true);
  const eft = modeId === 'eft' && tier === 'l3';
  const reader = tier === 'l3' && (eft || !!studyMode);
  const l4 = level === 'l4';
  const reading = reader && showNotes;
  const teaching = reading ? studyMode : undefined;
  const choose = useCallback((id:string) => {
    setSelectedCompId(id);
    if (id === 'ci-clamp' || id === 'ci-cdn') {
      setRoute(id === 'ci-clamp' ? 'signal' : 'power');
    }
  }, [setSelectedCompId, setRoute]);
  // Entering the EFT case from a different lab or the rules table must
  // select the same example port as entering from the EFT lesson itself.
  useLayoutEffect(() => {
    if (reading && eft && l4) choose(examplePort(symptom));
  }, [reading, eft, l4, symptom, choose]);
  const list = eft ? order : studyMode && reader ? partList(studyMode,eutMount) : null;
  const parts = list ? list.map(id => config.components.find(c=>c.id===id)!) : config.components;
  const activeComp = parts.find(c=>c.id===selectedCompId) ?? parts[0];
  const highlightedId = activeComp.id;
  const changeDemo = (m:Mode) => {
    expand(false);
    const switchingPort = (lan || modeId === 'ce') &&
      document.activeElement?.closest('.ce-ports, .eft-route');
    onSelectScene(config.id,m);
    if (switchingPort) requestAnimationFrame(() => {
      if (document.activeElement === document.body) {
        document.querySelector<HTMLElement>('.ce-ports [aria-pressed=true], .eft-route [aria-pressed=true]')
          ?.focus({ preventScroll: true });
      }
    });
  };
  const setPath = (path: Route) => {
    setRoute(path);
    if (path !== 'auto' && ['ci-clamp','ci-cdn'].includes(selectedCompId)) {
      setSelectedCompId(path === 'power' ? 'ci-cdn' : 'ci-clamp');
    }
  };
  const eftRoute = reading && eft ? route : undefined;
  const [available, setAvailable] = useState<Set<string> | null>(null);
  useEffect(()=>{
    if (!reading || !compact) return;
    const key = (e:KeyboardEvent)=>{
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      window.scrollTo(0,0);
      if (expanded) expand(false); else toggle('lab-notes');
    };
    document.addEventListener('keydown',key);
    return ()=>document.removeEventListener('keydown',key);
  },[reading,compact,expanded,toggle]);
  // A sheet covers the lab on small screens. Freeze only the demo clock underneath it.
  const animate = playing && !hand && !(compact && (showTests || (showNotes && (!reading || expanded))));
  const readings = useRef<((value: LabTelemetry) => void) | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const seek = useRef<((s:number)=>void)|null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const stateRef = useRef({ teaching, english, eftRoute, eftReplay: replay, modeId, tier: sceneTier, playing: animate, polarization, eutMount, coilAxis, effects, rate, showNotes });
  useEffect(() => {
    stateRef.current = { teaching, english, eftRoute, eftReplay: replay, modeId, tier: sceneTier, playing: animate, polarization, eutMount, coilAxis, effects, rate, showNotes };
    redraw.current?.();
  }, [modeId, sceneTier, animate, polarization, eutMount, coilAxis, effects, rate, showNotes, eftRoute, replay, teaching, english]);

  const highlightFnRef = useRef<((id: string | null) => void) | null>(null);
  const view = useRef<((action: ViewAction, id: string) => void) | null>(null);

  const refreshLabels = useRef<((translate: typeof tr) => void) | null>(null);

  // Make the canvas available to the detail view on first mount as well.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const builder = config === lanBench ? buildCeLan : SCENE_BUILDERS[config.id];
    if (!builder) return;

    let renderer: THREE.WebGLRenderer;
    const showFallback = () => { container.hidden = true; setWebgl(false); };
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
    seek.current=controller.seek??null;
    const nav = createLabCamera(scene, camera, renderer.domElement, config === lanBench ? 'ce-lan' : config.id, controller, choose);
    borrow.current = shareCanvas(renderer, nav.controls, () => redraw.current?.());
    const pinLabels = attachPins(scene,config.components);
    const labels = createCallouts(scene, container, choose);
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
    highlightFnRef.current = (id) => { controller.setHighlight(id); labels.select(id); };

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
      const teachingChanged=previous?.teaching!==state.teaching;
      if (layoutChanged || teachingChanged || previous?.english!==state.english) {
        pinLabels(state.teaching,state.eutMount,state.english);
        labels.refresh();
      }
      if (layoutChanged) {
        nav.reset(state);
        const ids = nav.visibleIds();
        setAvailable(ids);
        const options=state.teaching?partList(state.teaching,state.eutMount):null;
        setSelectedCompId(current => options ? (options.includes(current as PartId)?current:options[0]) : ids.has(current) ? current :
          config.components.find(part => ids.has(part.id))?.id ?? config.components[0].id);
      }
      const openedNotes = state.showNotes && (teachingChanged || !previous?.showNotes || previous?.tier !== state.tier ||
        previous?.eftRoute !== state.eftRoute || previous?.eftReplay !== state.eftReplay || layoutChanged);
      previous = state;
      const moving = nav.update(dt);
      renderer.render(scene, camera);
      labels.update(camera,!!state.teaching);

      hudAccum += dt;
      if (state.showNotes && (openedNotes || hudAccum >= 0.16 || !state.playing || setupChanged)) {
        hudAccum = 0;
        if (openedNotes || !lastHud || lastHud.primaryLabel !== latestTelemetry.primaryLabel
          || lastHud.primaryValue !== latestTelemetry.primaryValue
          || lastHud.secondaryLabel !== latestTelemetry.secondaryLabel
          || lastHud.diagramPhase !== latestTelemetry.diagramPhase
          || lastHud.studyPhase !== latestTelemetry.studyPhase
          || lastHud.eftReturning !== latestTelemetry.eftReturning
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
      setWebgl(true);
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
      seek.current = null;
      refreshLabels.current = null;
    };
  }, [config, setSelectedCompId, choose]);

  useEffect(() => {
    highlightFnRef.current?.(highlightedId);
    redraw.current?.();
  }, [highlightedId]);

  useEffect(() => {
    refreshLabels.current?.(tr);
  }, [tr, config]);

  const currentPart = activeComp.id as Part;
  const componentName = eft ? lesson((cn,en)=>english?en:cn,currentPart).name : studyMode && reader ? L(partName(activeComp.id as PartId,studyMode)) : tr(activeComp.name);
  // Keep a trailing model or dimension together when the heading wraps.
  const qualifier = componentName.match(/^([^（(]+)([（(][^（）()]+[）)])$/u);

  const unavailable = available !== null && !available.has(activeComp.id);

  const cycleAxis = () =>
    setCoilAxis((a) => (a === 'Z' ? 'X' : a === 'X' ? 'Y' : 'Z'));

  const partIndex = parts.indexOf(activeComp);
  const stepPart = (step: number) => {
    choose(parts[(partIndex + step + parts.length) % parts.length].id);
  };
  // L4 shares the L3 bench, paths and compact reader. It never enters test data.
  const pickCase = (id: Symptom) => {
    setSymptom(id);
    choose(examplePort(id));
    setReplay(count => count + 1);
  };
  const openPhysics = (part: Part | PartId) => {
    choose(part);
    setDepth('physics');
    setLevel('l3');
    requestAnimationFrame(() => document.getElementById('eft-physics')?.focus({preventScroll:true}));
  };
  const showExample = () => {
    pickCase(symptom);
    expand(false);
    setEffects(true);
    setPlaying(true);
    window.scrollTo(0,0);
  };
  const playSegment = (part:PartId)=>{
    if(!teaching)return;
    choose(part);
    expand(false);
    setPlaying(true);
    setEffects(true);
    seek.current?.(startTime(teaching,part,eutMount));
    view.current?.('home',part);
    redraw.current?.();
    window.scrollTo(0,0);
  };
  const tierPicker = (prefix: string) => (
    <div className="lesson-picker" data-extended={true} role="group" aria-label={tr("选择学习层级")}>
      {(['l1', 'l2', 'l3'] as const).map(t => (
        <button key={t} type="button" id={`${prefix}-tier-${t}`} title={tr(TIER_META[t].hint)}
          aria-pressed={!l4 && tier === t} onClick={() => {
            if (reading) window.scrollTo(0,0);
            setRulers(t === 'l2');
            setLevel(t);
            expand(false);
          }}>
          {tr(TIER_META[t].short)}
        </button>
      ))}
      <button id={`${prefix}-tier-l4`} type="button" aria-pressed={l4}
        title={english?'Troubleshoot symptoms':'根据故障现象，比较整改思路与复测方法'}
        onClick={() => {
          window.scrollTo(0,0);
          setRulers(false);
          setLevel('l4');
          expand(false);
        }}>
        {english?'L4 Debug':'L4 整改'}
      </button>
    </div>
  );
  const modeLabel = studyMode && (reading || modeId === 'power') ? L(topics[studyMode].title)
    : modeId === 'ce' ? L(topics.ce.title) + ' (150 kHz–30 MHz)' : tr(activeMode.label);
  const shortTitle = studyMode ? (studyMode==='harmonics'?(english?'Harmonics':'谐波'):studyMode==='flicker'?(english?'Flicker':'闪烁'):studyMode==='prox-mag'?(english?'Mag.':'近场磁场'):studyMode==='prox'?(english?'RF':'无线近场'):tests[studyMode].toUpperCase()) : 'EFT';
  const modeTitle = modeLabel.match(/^(.+?)\s*[（(]([^（）()]+)[）)]$/u);
  const polarLabel = polarization === 'H' ? tr('水平 H') : tr('垂直 V');
  const playLabel = playing ? tr('暂停动画') : tr('播放动画');
  const focusLabel = unavailable ? tr('当前布置未显示') : tr('聚焦') + ' · ' + componentName;
  const focusPart = () => {
    view.current?.('focus', activeComp.id);
    if (reading) {expand(false);window.scrollTo(0,0);}
    else if (compact && showNotes) toggle('lab-notes');
  };
  const partPicker = (
    <div className="part-nav">
      <label className="part-current" title={componentName}>
        <Box size={21} aria-hidden="true" />
        <span>{componentName.split(/[（(]/)[0].trim()}</span>
        <ChevronDown size={15} aria-hidden="true" />
        <select aria-label={tr('选择组件')} value={activeComp.id} onChange={event => choose(event.target.value)}>
          {parts.map(comp => <option key={comp.id} value={comp.id}>{eft ? lesson((zh,en)=>english?en:zh,comp.id as Part).name : studyMode && reader ? L(partName(comp.id as PartId,studyMode)) : tr(comp.name)}</option>)}
        </select>
      </label>
      <button type="button" className="tool-button" aria-label={tr("上一个组件")} onClick={() => stepPart(-1)}><ChevronLeft size={19} /></button>
      <span className="part-count">{partIndex + 1} / {parts.length}</span>
      <button type="button" className="tool-button" aria-label={tr("下一个组件")} onClick={() => stepPart(1)}><ChevronRight size={19} /></button>
    </div>
  );

  const readerPicker = <>
    <button type="button" className="tool-button study-menu" title={testsLabel} aria-label={testsLabel}
      aria-haspopup="dialog" aria-expanded={showTests} onClick={()=>toggle('test-directory')}>
       <List size={19} aria-hidden="true" />
    </button>
    {partPicker}
  </>;

  return (
    <section className="lab-grid" aria-labelledby="lab-heading" data-immersive={immersive} data-hand={hand} data-study={studyMode} data-eft={reading} data-read={reading && compact && expanded}>
      <div className="lab-toolbar">
        <button type="button" className="directory-toggle toggle-tests" aria-expanded={showTests}
          aria-controls={showTests ? 'test-directory' : undefined} aria-haspopup={compact ? 'dialog' : undefined}
          aria-label={testsLabel} title={testsLabel} onClick={() => toggle('test-directory')}>
          <List size={21} aria-hidden="true" />
          <span className="lab-long">{tr('测试目录')}</span><span className="lab-short">{tr('目录')}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        <div className="current-mode">
          <h1 id="lab-heading">{reading ? <><span className="eft-short-title">{lan ? 'CE LAN' : shortTitle}</span><strong className="eft-full-title">{modeTitle ? modeTitle[1] : modeLabel}</strong></> : modeTitle ? modeTitle[1] : modeLabel}</h1>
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
            <TestDirectory activeScene={config.id} activeMode={studyMode??modeId} onSelectScene={(scene, mode) => {
              expand(false);
              toggle('test-directory');
              setDetail(false);
              setRulers(false);
              if (mode !== section) {
                // Keep the selected layer, but start a fresh L3 topic with its first part.
                if(mode && isMode(mode) && scene===config.id && !lan && mode!=='ce-lan' && reader && !l4) choose(partList(mode,eutMount)[0]);
                if (mode === 'eft' && scene === config.id && reader && !l4) choose('ci-cdn');
              }
              window.scrollTo(0,0);
              onSelectScene(scene, mode);
            }} />
          </LabPanel>
        )}
        <div className="lab-stage-card" inert={hand}>
          <div className="canvas-viewport">
            {(lan || modeId === 'ce') && !hand && !immersive && !(teaching && webgl) && (
              <div className="ce-ports" role="group" aria-label={english ? 'CE port' : '传导发射端口'}>
                <button type="button" aria-pressed={!lan} onClick={()=>lan && changeDemo('ce')}>{english ? 'Mains' : '电源口'}</button>
                <button type="button" aria-pressed={lan} onClick={()=>!lan && changeDemo('ce-lan')}>{english ? 'LAN' : '网口'}</button>
              </div>
            )}
            {lan && !teaching && !immersive && <div className="lan-key">
              <span>{english ? 'AAN · Draft' : 'AAN 电压法 · 待核'}</span>
              <small>{english ? 'Supply omitted' : '省略供电支路'}</small>
            </div>}
            <div ref={containerRef} className="lab-render" role="group" aria-label={tr("拖动旋转 · 双指或滚轮缩放 · 点选设备")} />
            <div className="lab-fallback" role="status">
              {lan ? <div className="lan-fallback">
                <LanWiring />
                <small>{english ? '3D unavailable · Supply omitted' : '当前无法显示 3D · 图中省略供电支路'}</small>
              </div> : tr('此浏览器无法显示 3D 场景。请在下方选取组件，打开解说查看布置、尺寸与原理。')}
            </div>
          </div>
          {teaching && webgl && <Track key={teaching} ref={readings} mode={teaching}
            switchTo={changeDemo} replay={()=>playSegment(activeComp.id as PartId)} effects={effects} enable={()=>setEffects(true)}/>}
          {reading && eft && webgl && <EftTrack ref={readings} route={route} setRoute={setPath} playing={animate} effects={effects}
            enable={()=>setEffects(true)} replay={()=>{setPlaying(true);setReplay(r=>r+1);}} />}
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
            {lan && <button id="lan-limits" type="button" className="adjust-scene"
              title={english ? 'Wired LAN limits · Table 7' : '有线网络端口限值 · 表 7'}
              onClick={()=>onOpenTestItem('ce-lan')}>
              <span className="lab-long">{english ? 'Table 7 · Limits' : '表 7 限值'}</span>
                <span className="lab-short">{english ? 'Limits' : '限值'}</span>
            </button>}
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
        {teaching && <Reader key={teaching} mode={teaching} fix={l4} switchTo={changeDemo}
          picker={readerPicker} part={activeComp.id as PartId} select={choose} depth={depth} setDepth={setDepth}
          close={()=>{window.scrollTo(0,0);expand(false);toggle('lab-notes');document.querySelector<HTMLButtonElement>('.toggle-notes')?.focus({preventScroll:true});}}
          focusPart={focusPart} canFocus={!unavailable} mount={eutMount} openRule={()=>onOpenTestItem(lan ? 'ce-lan' : tests[teaching])} webgl={webgl}
          effects={effects} toggleEffects={()=>setEffects(v=>!v)} expanded={expanded} expand={()=>{window.scrollTo(0,0);expand(v=>!v);}}
          showExample={playSegment}
          openPhysics={openPhysics}/>}
        {reading && eft && <EftLesson fix={l4 ? {symptom, pick:pickCase, showExample, openPhysics} : undefined} picker={readerPicker} part={currentPart} select={choose} depth={depth} setDepth={setDepth}
          close={()=>{window.scrollTo(0,0);expand(false);toggle('lab-notes');document.querySelector<HTMLButtonElement>('.toggle-notes')?.focus({preventScroll:true});}}
          focusPart={focusPart} mount={eutMount} openRule={()=>onOpenTestItem('eft')} webgl={webgl}
          effects={effects} toggleEffects={()=>setEffects(v=>!v)} expanded={expanded} expand={()=>{window.scrollTo(0,0);expand(v=>!v);}} />}
        {showNotes && !reading && (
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
                    onClick={() => onOpenTestItem(lan ? 'ce-lan' : tid)}
                  >
                    {tr("查看「")}{lan ? 'CE LAN' : tid.toUpperCase()}{tr("」限值与例外规则 →")}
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
          aria-controls={showNotes ? 'lab-notes' : undefined} aria-haspopup={compact && !reader ? 'dialog' : undefined}
          aria-label={notesLabel} title={notesLabel} onClick={() => { setRulers(level === 'l2'); expand(false); toggle('lab-notes'); }}>
          <BookOpen size={21} aria-hidden="true" />
          <span className="lab-long">{tr('组件解说')}</span><span className="lab-short">{tr('解说')}</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>}
    </section>
  );
}
