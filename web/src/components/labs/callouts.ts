import * as THREE from 'three';

interface Tag {
  node: THREE.Object3D;
  last: THREE.Matrix4;
  shown: boolean;
  midpoint?: THREE.Vector3;
  text: HTMLSpanElement;
  leader: HTMLSpanElement;
  x: number;
  y: number;
  ax: number;
  ay: number;
  w: number;
  h: number;
}

export function isShown(node: THREE.Object3D) {
  for (let p: THREE.Object3D | null = node; p; p = p.parent) if (!p.visible) return false;
  return true;
}

// Keep dimension text in CSS pixels. Only the label moves to avoid collisions,
// never its world anchor, the measured line or either endpoint.
export function createCallouts(scene: THREE.Scene, host: HTMLElement, choose?: (id:string)=>void) {
  let localize=(s:string)=>s;
  const tags: Tag[] = [];
  // Project only the four existing floor corners for a soft contact shadow.
  // Keep it separate from the animated canvas so the browser can reuse it.
  const corners: THREE.Vector3[] = [];
  scene.traverse((node) => {
    if (node.userData.ground) {
      const { min, max } = new THREE.Box3().setFromObject(node);
      for (const [x, z] of [[min.x, min.z], [max.x, min.z], [max.x, max.z], [min.x, max.z]]) {
        corners.push(new THREE.Vector3(x, min.y, z));
      }
    }
    const data = node.userData.callout;
    if (!data) return;
    const part=node.userData.readerPart;
    const text = document.createElement(part?'button':'span');
    if (text instanceof HTMLButtonElement) {
      text.type='button';
      text.addEventListener('click',()=>choose?.(part));
    }
    const leader = document.createElement('span');
    text.className = 'lab-callout';
    leader.className = 'lab-leader';
    text.textContent = data.text;
    text.style.color = data.fg ?? '#104b56';
    leader.style.background = text.style.borderColor = data.border ?? '#168490';
    if (data.bg) text.style.background = data.bg;
    leader.hidden = true;
    text.style.visibility = 'hidden';
    host.append(leader, text);
    tags.push({ last: new THREE.Matrix4(), shown: false, node, text, leader, midpoint: data.midpoint,
      x: 0, y: 0, ax: 0, ay: 0, w: 0, h: 0 });
  });
  const shadow = document.createElement('div');
  shadow.className = 'lab-shadow';
  host.prepend(shadow);
  const point = new THREE.Vector3();
  const placed: Tag[] = [];
  const clamp = THREE.MathUtils.clamp;
  const lastView = new THREE.Matrix4();
  let dirty = true;
  let width = 0;
  let height = 0;

  function resize(w: number, h: number) {
    dirty = true;
    lastView.identity();
    width = w;
    height = h;
    for (const tag of tags) {
      if (tag.node.userData.readerPart) {
        const tr=tag.node.userData.studyPin?(s:string)=>s:localize;
        const full=tr(tag.node.userData.callout.text);
        tag.text.textContent = w<495 || h<240 ? tr(tag.node.userData.shortLabel) : full;
        tag.text.setAttribute('aria-label',full);
      } else if (tag.node.userData.callout.compactText) {
        const { text, compactText } = tag.node.userData.callout;
        tag.text.textContent = localize(w < 620 || h < 265 ? compactText : text);
        tag.text.title = localize(text);
        tag.text.setAttribute('aria-label', localize(text));
      }
      tag.w = tag.text.offsetWidth;
      tag.h = tag.text.offsetHeight;
    }
  }

  function update(camera: THREE.Camera, study = false) {
    // Skip layout work on animation frames that only change equipment or waves.
    for (const tag of tags) {
      const shown = (!study || !!tag.node.userData.studyPin) && isShown(tag.node);
      if (shown !== tag.shown || (shown && !tag.last.equals(tag.node.matrixWorld))) {
        if(shown!==tag.shown&&tag.node.userData.readerPart) {
          if(shown)tag.text.dataset.part=tag.node.userData.readerPart;
          else delete tag.text.dataset.part;
        }
        tag.shown = shown;
        tag.last.copy(tag.node.matrixWorld);
        dirty = true;
      }
    }
    const moved = !camera.matrixWorld.equals(lastView);
    if (!dirty && !moved) return;
    if (moved) {
      const polygon = corners.map(corner => {
        point.copy(corner).project(camera);
        return Math.abs(point.z) < 1 ? (point.x + 1) * 50 + '% ' + (1 - point.y) * 50 + '%' : '';
      });
      shadow.style.setProperty('--footprint', polygon.every(Boolean) ? 'polygon(' + polygon.join(',') + ')' : '');
      lastView.copy(camera.matrixWorld);
    }
    dirty = false;
    placed.length = 0;
    let crowded = false;
    for (const tag of tags) {
      const { node, text, leader, midpoint, w, h } = tag;
      point.setFromMatrixPosition(node.matrixWorld).project(camera);
      const px = (point.x + 1) * width / 2 + (width>=495&&height>=240?node.userData.offsetX??0:0);
      const py = (1 - point.y) * height / 2 + (node.userData.callout.offsetY ?? 0);
      if (midpoint) point.copy(midpoint).applyMatrix4(node.parent!.matrixWorld).project(camera);
      const ax = (point.x + 1) * width / 2;
      const ay = (1 - point.y) * height / 2;
      if (!tag.shown || Math.abs(point.z) > 1 || ax < -w / 2 || ax > width + w / 2 ||
          ay < -h || ay > height + h) {
        text.style.visibility = 'hidden';
        leader.hidden = true;
        continue;
      }
      const align = node.userData.callout.align;
      const left = align === 'end' ? px - w - 6 : align === 'start' ? px + 6 : px - w / 2;
      let x = Math.round(clamp(left, 6, width - w - 6));
      // Short viewports fan out labels, retaining each leader at its true anchor.
      const part=node.userData.readerPart;
      if(part && (width<495 || height<240)) {
        const at = node.userData.lane ?? ({'ci-generator':.15,'ci-cdn':.46,'ci-eut':.80,'ci-clamp':.32,'ci-grp':.78} as Record<string,number>)[part] ?? .5;
        const narrow=width<300;
        x=Math.round(clamp((narrow?at*width:(px+at*width)/2)-w/2,4,width-w-4));
      }
      let y = Math.round(clamp(py - h / 2, 6, height - h - 6));
      let cost = Infinity;
      // Try the nearest free row above or below, including wrapped labels.
      for (let row = 6; row <= height - h - 6; row += 4) {
        const distance = Math.abs(row + h / 2 - py);
        if (distance >= cost) continue;
        if (placed.some(t => x < t.x + t.w + 4 && x + w + 4 > t.x &&
            row < t.y + t.h + 4 && row + h + 4 > t.y)) continue;
        cost = distance;
        y = row;
      }
      tag.x = x;
      tag.y = y;
      tag.ax = ax;
      tag.ay = ay;
      if (cost === Infinity) crowded = true;
      placed.push(tag);
    }
    // In a short viewport, greedy placement can leave several gaps that are all
    // too small for the last caption. Pack the visible rows in anchor order.
    if (crowded) {
      const room = height - placed.reduce((sum, tag) => sum + tag.h, 0);
      const gap = clamp(Math.floor(room / (placed.length + 1)), 0, 5);
      let top = Math.round((room - gap * (placed.length - 1)) / 2);
      for (const tag of placed.sort((a, b) => a.ay - b.ay)) {
        tag.y = top;
        top += tag.h + gap;
      }
    }
    for (const { text, leader, x, y, w, h, ax, ay } of placed) {
      text.style.visibility = 'visible';
      text.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      const dx = clamp(ax, x + 5, x + w - 5) - ax;
      const dy = clamp(ay, y + 4, y + h - 4) - ay;
      const length = Math.hypot(dx, dy);
      leader.hidden = length < 6;
      if (!leader.hidden) {
        leader.style.transform = 'translate(' + ax + 'px,' + ay + 'px) rotate(' +
          Math.atan2(dy, dx) + 'rad) scaleX(' + length + ')';
      }
    }
  }
  function select(id:string|null) {
    for(const tag of tags) if(tag.node.userData.readerPart) tag.text.setAttribute('aria-pressed',String(tag.node.userData.readerPart===id));
  }
  function refresh() {
    resize(width,height);
  }
  function translate(tr: (text: string) => string) {
    localize=tr;
    for (const tag of tags) tag.text.textContent = tr(tag.node.userData.callout.text);
    resize(width, height);
  }

  return { resize, update, refresh, translate, select };
}
