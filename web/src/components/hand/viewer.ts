import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { lightLab } from '../labs/lighting';
import { assembly, vec, type Point } from './parts';
import type { State } from './rules';
import type { BorrowCanvas } from './sharedCanvas';

const clamp = T.MathUtils.clamp;
const home = [1.97, 5.15, 8] as Point;
const top = [0, 8, 0.032] as Point;
function clearModels(scene: T.Scene) {
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture>();
  scene.traverse((child) => {
    if (child instanceof T.Mesh) {
      resources.add(child.geometry);
      for (const m of Array.isArray(child.material) ? child.material : [child.material]) {
        resources.add(m);
        for (const v of Object.values(m)) if (v instanceof T.Texture) resources.add(v);
      }
    }
  });
  resources.forEach((r) => r.dispose());
  scene.clear();
}
// Keep ownership and failure handling here so controls and references still work
// when WebGL is unavailable. The main lab is the sole owner of the renderer.
export function mountHand(
  host: HTMLElement,
  borrow: BorrowCanvas | null,
  focus: (id: string) => void,
  problem: (lost: boolean) => void
) {
  const loan = borrow?.();
  if (!loan) {
    problem(true);
    return null;
  }
  try {
    const view = start(host, focus, problem, loan.renderer);
    return {
      ...view,
      update(state: State) {
        try {
          view.update(state);
        } catch (error) {
          console.error(error);
          problem(true);
        }
      },
      dispose() {
        view.dispose();
        loan.release();
      },
    };
  } catch (error) {
    console.warn(error);
    loan.release();
    problem(true);
    return null;
  }
}

function start(
  host: HTMLElement,
  change: (id: string) => void,
  problem: (lost: boolean) => void,
  renderer: T.WebGLRenderer
) {
  const canvas = renderer.domElement;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const tags = document.createElement('div');
  tags.className = 'labels';
  host.append(canvas, tags);
  const camera = new T.OrthographicCamera(-3, 3, 1.8, -1.8, 0.03, 40);
  camera.position.copy(vec(home));
  const nav = new OrbitControls(camera, canvas);
  nav.enablePan = false;
  nav.enableDamping = false;
  nav.minZoom = 0.73;
  nav.maxZoom = 3.65;
  nav.maxPolarAngle = 1.464;
  nav.minPolarAngle = 0.002;
  nav.rotateSpeed = 0.73;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scene = new T.Scene(),
    release = () => {},
    items: ReturnType<typeof assembly>,
    state: State;
  let width = 1,
    height = 1,
    renderId = 0,
    tween = 0,
    selected = '',
    visible = true,
    flat = false,
    lost = false,
    dead = false;
  let marked = true;
  let anchors: {
    id: string;
    pos: Point;
    priority: number;
    side: number;
    btn: HTMLButtonElement;
    leader: HTMLElement;
    txt: HTMLElement;
  }[] = [];
  function anchorsUpdate() {
    if (!items) return;
    tags.hidden = !visible;
    if (!visible) return;
    const tight = height < 265;
    const mobile = width < 550 || tight,
      close = !!selected;
    const placed: { x: number; y: number; w: number; h: number }[] = [];
    const seq = [...anchors].sort(
      (a, b) => (b.id === selected ? 100 : b.priority) - (a.id === selected ? 100 : a.priority)
    );
    const get = (p: Point) => {
      const v = vec(p).project(camera);
      return [(1 + v.x) * width * 0.5, (1 - v.y) * height * 0.5];
    };
    const markPoints = seq.map((o) => get(o.pos));
    for (const [i, k] of seq.entries()) {
      const active = k.id === selected || (state.isolated && k.id === 'p1' && selected === 'p2');
      const reject = () => {
        k.btn.style.display = 'none';
      };
      const [u, v] = markPoints[i];
      if (
        u < 3 ||
        v < 2 ||
        u > width - 3 ||
        v > height - 3 ||
        (!active &&
          ((mobile && k.id === 'eut' && close) ||
            (mobile && k.id.endsWith('1') && !(state.isolated && k.id === 'p1')) ||
            (state.role === 'both' && k.id.endsWith('1') && !(state.isolated && k.id === 'p1')) ||
            (state.role === 'both' && k.id.endsWith('3') && !state.isolated) ||
            (mobile && state.role === 'both' && k.id.endsWith('3')) ||
            (close &&
              camera.zoom > 1.65 &&
              Math.hypot(u - width * 0.5, v - height * 0.48) > Math.min(width * 0.39, 310))))
      ) {
        reject();
        continue;
      }
      k.btn.style.display = 'block';
      k.btn.dataset.active = String(active);
      const w = k.txt.offsetWidth,
        h = k.txt.offsetHeight;
      let side = k.side;
      if (state.role === 'both' && k.id.startsWith('p') && !state.isolated) side = 1;
      if (state.role === 'both' && k.id.startsWith('g')) side = -1;
      const align = k.id === 'eut' && mobile ? -16 : k.id.endsWith('1') ? -15 : k.id.endsWith('2') ? 17 : 0;
      let ok = false;
      const off =
        k.id === 'eut'
          ? mobile
            ? 19
            : 32
          : mobile
            ? 33
            : k.id === 'clamp'
              ? 55
              : k.id.endsWith('1')
                ? 45
                : k.id.endsWith('3')
                  ? 43
                  : 63;
      const ext = tight ? clamp(height / 430, 0.4, 0.67) : clamp(height / 415, 0.74, 1.4);
      for (const [yAdd, xAdd] of [
        [side * off, align],
        [side * (off + 22), align],
        [side * off, -w * 0.65],
        [side * off, w * 0.65],
        [side * (off + 52), 0],
        [-side * off, 0],
        [-side * (off + 28), 0],
        [side * 14, align],
        [side * 14, -w * 0.75],
        [side * 14, w * 0.75],
        [side * 18, w * 1.12],
        [side * 18, -w * 1.12],
      ]) {
        const x = clamp(u + xAdd - w / 2, 6, width - w - 6),
          y = v + yAdd * ext - (yAdd < 0 ? h : 0);
        if (y < 4 || y + h > height - 5) continue;
        if (placed.some((b) => x < b.x + b.w + 5 && x + w + 5 > b.x && y < b.y + b.h + 5 && y + h + 5 > b.y))
          continue;
        if (
          markPoints.some(
            ([px, py], j) => i !== j && x - 4 <= px && px <= x + w + 4 && y - 5 <= py && py <= y + h + 5
          )
        )
          continue;
        const dx = clamp(u, x + 7, x + w - 7) - u,
          dy = y + (yAdd < 0 ? h : 0) - v;
        const len = Math.hypot(dx, dy);
        if (len > height * 0.45 && !active) continue;
        placed.push({ x, y, w, h });
        k.btn.style.transform = 'translate(' + u + 'px,' + v + 'px)';
        k.txt.style.transform = 'translate(' + Math.round(x - u) + 'px,' + Math.round(y - v) + 'px)';
        k.leader.style.width = len + 'px';
        k.leader.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
        ok = true;
        break;
      }
      if (!ok) reject();
    }
  }
  function draw() {
    renderId = 0;
    if (dead || !items || lost || document.hidden || width < 10 || height < 10) return;
    renderer.render(scene, camera);
    anchorsUpdate();
  }
  function request() {
    if (!renderId && !dead && !document.hidden) renderId = requestAnimationFrame(draw);
  }
  nav.addEventListener('change', request);
  function cancel() {
    if (tween) cancelAnimationFrame(tween);
    tween = 0;
  }
  function startDrag() {
    cancel();
  }
  nav.addEventListener('start', startDrag);
  function fit() {
    if (!items) return;
    const bounds = new T.Box3();
    const mv = new T.Matrix4();
    const dir = vec(flat ? top : home);
    const aim = new T.Vector3(0, 0.17, 0);
    const look = new T.Matrix4().lookAt(aim.clone().add(dir), aim, camera.up);
    mv.copy(look).invert();
    for (const x of [-2.12, 2.12])
      for (const z of [-1.06, 1.06])
        for (const y of [-0.08, 0]) bounds.expandByPoint(new T.Vector3(x, y, z).applyMatrix4(mv));
    for (const x of [-1.86, -0.84])
      for (const z of [-0.72, -0.03]) bounds.expandByPoint(new T.Vector3(x, 1.05, z).applyMatrix4(mv));
    const d = bounds.getSize(new T.Vector3()),
      center = bounds.getCenter(new T.Vector3()).applyMatrix4(look);
    const margin = width < 550 ? 1.06 : 1.115;
    const w = Math.max(
      d.x * margin,
      (d.y * width) / Math.max(90, height - (height < 265 ? 48 : width < 550 ? 65 : 84))
    );
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = ((w * height) / width) * 0.5;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    return { center, dir };
  }
  function move(eye: T.Vector3, target: T.Vector3, z: number, smooth = true) {
    cancel();
    const p = camera.position.clone(),
      c = nav.target.clone(),
      zoom = camera.zoom;
    const start = performance.now();
    const step = (now: number) => {
      const a = !smooth || reduced.matches ? 1 : clamp((now - start) / 295, 0, 1);
      const k = a * a * (3 - 2 * a);
      nav.target.lerpVectors(c, target, k);
      camera.position.lerpVectors(p, eye, k);
      camera.zoom = T.MathUtils.lerp(zoom, z, k);
      camera.updateProjectionMatrix();
      nav.update();
      request();
      if (a < 1) tween = requestAnimationFrame(step);
      else tween = 0;
    };
    step(start);
  }
  function view(id = '', smooth = true) {
    selected = id;
    const cfg = fit();
    if (!cfg) return;
    const { center, dir } = cfg;
    const special = id && items.focus[id];
    if (special) {
      const focus = vec(special);
      focus.y = Math.max(0.13, focus.y);
      const zoom = id === 'eut' ? 1.85 : id === 'clamp' ? 2.25 : 2.48;
      move(focus.clone().add(dir), focus, zoom, smooth);
    } else move(center.clone().add(dir), center, 1, smooth);
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (w < 8 || h < 8) return;
    width = w;
    height = h;
    renderer.setDrawingBufferSize(
      w,
      h,
      Math.min(devicePixelRatio, w < 600 ? Math.SQRT2 : 2, Math.sqrt(1760000 / (w * h)))
    );
    fit();
    request();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  function key(on: boolean) {
    marked = on;
    if (!items) return;
    items.identify(on);
    for (const anchor of anchors) {
      const { btn, id, txt } = anchor;
      const isHand = id === 'g0' || (id === 'p0' && state.connected && !state.direct);
      const isHost = id === 'eut';
      const original = items.tags.find((m) => m.id === id)!;
      const name =
        !isHand || !marked
          ? original.name
          : id === 'g0'
            ? state.t('模拟手 · 握持', 'Hand · Grip')
            : state.t('模拟手 · 患者', 'Hand · Patient');
      btn.dataset.kind = isHost ? 'host' : isHand && marked ? 'hand' : 'part';
      btn.style.setProperty('--pin', isHand && marked ? '#6632c7' : isHost ? '#284864' : original.tint);
      txt.textContent = name;
      btn.title = isHand ? state.t('模拟手金属箔', 'Artificial hand foil') + ' · ' + original.name : name;
      btn.setAttribute('aria-label', state.t('查看', 'Inspect') + ' ' + btn.title);
    }
    request();
  }
  function update(s: State) {
    const keepPose = state && state.role === s.role && state.mode === s.mode && state.isolated === s.isolated;
    if (!keepPose) cancel();
    release();
    clearModels(scene);
    scene = new T.Scene();
    state = s;
    items = assembly(scene, s);
    release = lightLab(scene);
    tags.replaceChildren();
    anchors = items.tags.map((k) => {
      const btn = document.createElement('button');
      btn.className = 'pin';
      btn.type = 'button';
      btn.dataset.node = k.id;
      btn.style.setProperty('--pin', k.tint);
      const txt = document.createElement('span');
      txt.textContent = k.name;
      const leader = document.createElement('i');
      btn.append(leader, txt);
      tags.append(btn);
      btn.title = k.name;
      btn.setAttribute('aria-label', s.t('查看', 'Inspect') + ' ' + k.name);
      btn.onclick = () => change(selected === k.id ? '' : k.id);
      return { ...k, btn, leader, txt };
    });
    key(marked);
    if (!keepPose) view('', false);
    request();
  }
  function onLost(event: Event) {
    event.preventDefault();
    lost = true;
    cancel();
    problem(true);
  }
  function onRestored() {
    lost = false;
    problem(false);
    request();
  }
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  document.addEventListener('visibilitychange', request);
  return {
    update,
    view,
    key,
    pose(over: boolean) {
      flat = over;
      view(selected);
    },
    zoom(sign: number) {
      cancel();
      camera.zoom = clamp(camera.zoom * (sign > 0 ? 1.28 : 1 / 1.28), nav.minZoom, nav.maxZoom);
      camera.updateProjectionMatrix();
      request();
    },
    labels(on: boolean) {
      visible = on;
      request();
    },
    dispose() {
      dead = true;
      cancel();
      cancelAnimationFrame(renderId);
      release();
      ro.disconnect();
      document.removeEventListener('visibilitychange', request);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      nav.dispose();
      clearModels(scene);
      tags.remove();
    },
  };
}
