import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { isShown } from './callouts';
import { resolveComponentId, type LabSceneController, type LabRuntimeState } from './sceneTypes';

export type ViewAction = 'in' | 'out' | 'focus' | 'home';

export function createLabCamera(
  scene: THREE.Scene, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement,
  lab: string, controller: LabSceneController, select: (id: string) => void
) {
  const controls = new OrbitControls(camera, canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.enableDamping = !reduced;
  controls.dampingFactor = 0.14;
  controls.rotateSpeed = 0.56;
  controls.panSpeed = 0.75;
  controls.zoomSpeed = 0.82;
  controls.zoomToCursor = true;
  controls.minDistance = 0.35;
  controls.maxDistance = lab === 'chamber-3m' ? 14 : 8;
  controls.maxPolarAngle = Math.PI / 2 - 0.035;
  const home = controller.cameraDefaultPos.clone();
  const target = controller.cameraDefaultTarget.clone();
  const meshes: THREE.Mesh[] = [];
  scene.traverse(node => {
    if (node instanceof THREE.Mesh && !node.userData.illustration && resolveComponentId(node)) meshes.push(node);
  });
  function visibleIds() {
    const ids = new Set<string>();
    for (const mesh of meshes) {
      const id = resolveComponentId(mesh);
      if (id && isShown(mesh)) ids.add(id);
    }
    return ids;
  }
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const down = new THREE.Vector2();
  const contacts = new Set<number>();
  let tap = false;
  let tween: { from: THREE.Vector3; start: THREE.Vector3; to: THREE.Vector3; end: THREE.Vector3; time: number } | undefined;

  function stop() { tween = undefined; }
  controls.addEventListener('start', stop);
  function onDown(e: PointerEvent) {
    contacts.add(e.pointerId);
    tap = contacts.size === 1 && e.isPrimary && e.button === 0;
    down.set(e.clientX, e.clientY);
  }
  function onMove(e: PointerEvent) {
    if (tap && Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 8 : 4)) tap = false;
  }
  function onEnd(e: PointerEvent) {
    if (!contacts.delete(e.pointerId)) return;
    onMove(e);
    const pick = tap && e.type === 'pointerup' && !contacts.size;
    tap = false;
    if (!pick) return;
    const rect = canvas.getBoundingClientRect();
    const candidates = meshes.filter(isShown);
    function hit(dx: number, dy: number) {
      pointer.set(2 * (e.clientX + dx - rect.left) / rect.width - 1,
        1 - 2 * (e.clientY + dy - rect.top) / rect.height);
      ray.setFromCamera(pointer, camera);
      const first = ray.intersectObjects(candidates, false)[0];
      return first && resolveComponentId(first.object);
    }
    let id = hit(0, 0);
    // Retry near thin leads and rods only on a touch miss. Keep direct hits exact.
    if (!id && e.pointerType === 'touch') id = hit(-6, 0) || hit(6, 0) || hit(0, -6) || hit(0, 6);
    if (!id) return;
    select(id);
    if (!reduced) {
      const marker = document.createElement('span');
      marker.className = 'lab-hit';
      marker.style.left = (e.clientX - rect.left) + 'px';
      marker.style.top = (e.clientY - rect.top) + 'px';
      canvas.parentElement?.append(marker);
      marker.addEventListener('animationend', () => marker.remove(), { once: true });
    }
  }
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onEnd);
  canvas.addEventListener('pointercancel', onEnd);

  function resize() {
    const span = lab === 'conducted-immunity-bench' ? 1.36 : lab === 'ce-power-bench' ? 1.28 :
      lab === 'chamber-3m' ? 1.12 : 1.08;
    camera.zoom = Math.min(1, camera.aspect / span);
    camera.updateProjectionMatrix();
  }
  function reset(state: LabRuntimeState) {
    stop();
    home.copy(controller.cameraDefaultPos);
    target.copy(controller.cameraDefaultTarget);
    const floor = state.eutMount === 'floor';
    if (lab === 'chamber-3m' && state.modeId !== 're') {
      if (state.modeId === 'prox') {
        home.set(1.1, 2.65, 3.55);
        target.set(-1, 1.02, 0);
      } else {
        home.set(2.65, 3.2, 5.4);
        target.set(0, 1.15, 0);
      }
    } else if (lab === 'esd-bench' && floor) {
      target.y = 0.68;
    } else if (lab === 'conducted-immunity-bench' && floor) {
      target.y = 0.58;
    } else if (lab === 'magnetic-lab' && state.modeId === 'prox-mag' && !floor) {
      home.set(0.68, 1.38, 1.45);
      target.set(0, 0.93, 0.04);
    }
    controls.position0.copy(home);
    controls.target0.copy(target);
    controls.zoom0 = camera.zoom;
    controls.reset();
  }
  function action(kind: ViewAction, id: string, state: LabRuntimeState) {
    if (kind === 'home') return reset(state);
    const to = controls.target.clone();
    const axis = camera.position.clone().sub(to);
    let distance = axis.length() * (kind === 'in' ? 0.76 : 1 / 0.76);
    if (kind === 'focus') {
      const box = new THREE.Box3();
      const parts = meshes.filter(mesh => isShown(mesh) && resolveComponentId(mesh) === id);
      // Some EUT groups also contain the whole table and its supports.
      const housings = parts.filter(mesh => mesh.userData.focusBody);
      for (const mesh of housings.length ? housings : parts) box.expandByObject(mesh);
      if (box.isEmpty()) return;
      box.getCenter(to);
      const size = box.getSize(new THREE.Vector3());
      const slope = Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV() / 2));
      distance = 0.64 * size.length() / (slope * Math.min(1, camera.aspect));
    }
    controls.saveState();
    controls.reset();
    const end = axis.setLength(THREE.MathUtils.clamp(distance, controls.minDistance, controls.maxDistance)).add(to);
    tween = { from: controls.target.clone(), start: camera.position.clone(), to, end, time: 0 };
  }
  function update(dt: number) {
    if (tween) {
      tween.time += dt;
      const u = reduced ? 1 : Math.min(1, tween.time / 0.26);
      const f = 1 - (1 - u) ** 3;
      controls.target.lerpVectors(tween.from, tween.to, f);
      camera.position.lerpVectors(tween.start, tween.end, f);
      if (u === 1) stop();
    }
    controls.update();
    return !!tween;
  }
  function dispose() {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onEnd);
    canvas.removeEventListener('pointercancel', onEnd);
    controls.removeEventListener('start', stop);
    controls.dispose();
  }
  return { controls, visibleIds, resize, reset, update, action, dispose };
}
