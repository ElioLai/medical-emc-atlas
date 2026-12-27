import * as THREE from 'three';

// A leading marker and two softer trailing dots. Progress is per demonstration,
// not a physical waveform. Negative or completed progress hides the entire trail.
export function createPulseTrail(parent: THREE.Group, radius: number) {
  const geometry = new THREE.SphereGeometry(radius, 12, 10);
  const dots = [1, 0.76, 0.55].map((size) => {
    const dot = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
    }));
    dot.scale.setScalar(size);
    parent.add(dot);
    return dot;
  });

  return (progress: number, color: number, place: (position: THREE.Vector3, u: number) => void) => {
    dots.forEach((dot, i) => {
      const u = progress * 1.18 - i * 0.09;
      dot.visible = u > 0 && u < 1;
      if (!dot.visible) return;
      const fade = THREE.MathUtils.smoothstep(u, 0, 0.09)
        * (1 - THREE.MathUtils.smoothstep(u, 0.88, 1));
      dot.material.opacity = fade * (0.95 - i * 0.26);
      dot.material.color.setHex(color);
      place(dot.position, u);
    });
  };
}
