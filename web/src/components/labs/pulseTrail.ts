import * as THREE from 'three';

export const forward = 0x007ea6;
export const returning = 0xcd641d;
export const sample = 0x00866d;

const up = new THREE.Vector3(0, 1, 0);

// A dashed teaching guide and one tapered direction marker. Distances are in
// scene coordinates, but progress is deliberately independent of signal speed.
export function createRoute(parent: THREE.Group, points: THREE.Vector3[], color: number, size = 0.035) {
  const geometry = new THREE.BufferGeometry();
  const vertices = new THREE.BufferAttribute(new Float32Array(points.length * 3), 3);
  const distances = new THREE.BufferAttribute(new Float32Array(points.length), 1);
  geometry.setAttribute('position', vertices);
  geometry.setAttribute('lineDistance', distances);
  const guide = new THREE.Line(geometry, new THREE.LineDashedMaterial({
    color, dashSize: size * 1.8, gapSize: size, transparent: true,
    depthWrite: false, depthTest: false, toneMapped: false,
  }));
  const marker = new THREE.Mesh(new THREE.ConeGeometry(size, size * 3, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  guide.renderOrder = 5;
  marker.renderOrder = 6;
  guide.userData.illustration = marker.userData.illustration = true;
  guide.frustumCulled = false;
  parent.add(guide, marker);
  const tangent = new THREE.Vector3();
  let length = 0;

  function refresh() {
    length = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (i) length += p.distanceTo(points[i - 1]);
      vertices.setXYZ(i, p.x, p.y, p.z);
      distances.setX(i, length);
    }
    vertices.needsUpdate = distances.needsUpdate = true;
  }
  refresh();

  function show(progress: number, opacity = 0.64) {
    guide.visible = opacity > 0;
    guide.material.opacity = opacity;
    marker.visible = progress > 0 && progress < 1 && length > 0;
    if (!marker.visible) return;
    const distance = progress * length;
    let i = 1;
    while (i < points.length - 1 && distances.getX(i) < distance) i++;
    tangent.subVectors(points[i], points[i - 1]);
    const span = tangent.length();
    if (!span) { marker.visible = false; return; }
    const t = (distance - distances.getX(i - 1)) / span;
    marker.position.lerpVectors(points[i - 1], points[i], t);
    marker.quaternion.setFromUnitVectors(up, tangent.normalize());
    marker.material.opacity = 0.94 * THREE.MathUtils.smoothstep(progress, 0, 0.085)
      * (1 - THREE.MathUtils.smoothstep(progress, 0.89, 1));
  }
  return { points, refresh, show, hide: () => show(-1, 0), get length() { return length; } };
}

// Closed meridional sections around opposite sides of a loop. Their inner
// arrows agree on the local normal. All reverse together at a zero crossing.
export function createFlux(parent: THREE.Group, radius: number, color: number) {
  const vertices: number[] = [];
  const small = radius < 0.1;
  const arrows = new THREE.InstancedMesh(new THREE.ConeGeometry(small ? 0.13 : 0.065, small ? 0.42 : 0.21, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false }), 4);
  const transform = new THREE.Object3D();
  let index = 0;
  for (const sign of [-1, 1]) {
    for (const outer of [false, true]) {
      const span = outer ? 0.76 : 0.43;
      const height = outer ? 1.04 : 0.57;
      for (let i = 0; i < 40; i++) {
        for (const j of [i, i + 1]) {
          const angle = j * Math.PI / 20;
          vertices.push(sign * (1 - span * Math.cos(angle)), 0, height * Math.sin(angle));
        }
      }
      transform.position.set(sign * (1 - span), 0, 0);
      transform.rotation.x = Math.PI / 2;
      transform.updateMatrix();
      arrows.setMatrixAt(index++, transform.matrix);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
    color, transparent: true, depthWrite: false, toneMapped: false,
  }));
  lines.scale.setScalar(radius);
  arrows.scale.setScalar(radius);
  lines.userData.illustration = arrows.userData.illustration = true;
  parent.add(lines, arrows);
  return (elapsed: number, enabled: boolean) => {
    const phase = Math.cos(elapsed * Math.PI / 3.2);
    const strength = Math.abs(phase);
    lines.visible = arrows.visible = enabled;
    lines.material.opacity = 0.14 + 0.58 * strength;
    arrows.material.opacity = 0.9 * strength;
    arrows.rotation.x = phase < 0 ? Math.PI : 0;
  };
}
