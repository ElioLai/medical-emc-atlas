import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type BorrowCanvas = () => { renderer: THREE.WebGLRenderer; release: () => void };

// Keep the layout's camera, controls and animation clock alive. Only one view
// owns the canvas at a time, and only the visible scene may issue draw calls.
export function shareCanvas(
  renderer: THREE.WebGLRenderer,
  controls: OrbitControls,
  wake: () => void
): BorrowCanvas {
  const canvas = renderer.domElement;
  const original = canvas.parentElement!;
  return () => {
    const size = renderer.getSize(new THREE.Vector2());
    const ratio = renderer.getPixelRatio();
    const sibling = canvas.nextSibling;
    const touch = canvas.style.touchAction;
    const aria = canvas.getAttribute('aria-hidden');
    const tone = renderer.toneMapping;
    const active = controls.enabled;
    const enabled = renderer.shadowMap.enabled;
    const type = renderer.shadowMap.type;
    controls.enabled = false;
    renderer.toneMapping = THREE.NoToneMapping;
    canvas.setAttribute('aria-hidden', 'true');
    return {
      renderer,
      release() {
        if (!original.isConnected) return;
        if (aria === null) canvas.removeAttribute('aria-hidden');
        else canvas.setAttribute('aria-hidden', aria);
        canvas.style.touchAction = touch;
        original.insertBefore(canvas, sibling?.parentNode === original ? sibling : null);
        renderer.toneMapping = tone;
        renderer.shadowMap.enabled = enabled;
        renderer.shadowMap.type = type;
        renderer.setDrawingBufferSize(size.x, size.y, ratio);
        controls.enabled = active;
        wake();
      },
    };
  };
}
