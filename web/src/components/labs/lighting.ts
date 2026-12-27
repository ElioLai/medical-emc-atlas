import * as THREE from 'three';

// A broad ceiling reflection for satin metal. Evaluate in world space so the
// light stays fixed as the camera orbits. No cube capture or environment texture.
const ceilingReflection: THREE.MeshStandardMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `
    #include <lights_fragment_end>
    vec3 labRay = transformDirectionByInverseViewMatrix(reflect(-geometryViewDir, normal), viewMatrix);
    float blur = material.roughness;
    float ceiling = smoothstep(-0.18, 0.85, labRay.y);
    float strip = 1.0 - smoothstep(0.02, 0.13 + 0.65 * blur, abs(abs(labRay.x) - 0.35));
    float bounce = 0.09 + ceiling * (0.19 + 0.38 * strip * (1.0 - blur));
    reflectedLight.indirectSpecular += material.specularColorBlended * bounce * vec3(0.94, 0.98, 1.0);
  `);
};

export function lightLab(scene: THREE.Scene, chamber = false) {
  const sky = new THREE.HemisphereLight(0xf2f8ff, 0xcad6ed, chamber ? 1.42 : 1.28);
  const key = new THREE.DirectionalLight(0xfff7ee, chamber ? 2.15 : 1.84);
  key.position.set(-3.8, 8, 3.2);
  const fill = new THREE.DirectionalLight(0xddecff, 0.66);
  fill.position.set(4, 3, -2);
  scene.add(sky, key, fill);

  // Tighten the orthographic projection instead of increasing shadow resolution.
  key.castShadow = true;
  const shadow = key.shadow;
  const extent = chamber ? 4.6 : 2.45;
  const resolution = chamber ? 1024 : 512;
  shadow.mapSize.set(resolution, resolution);
  Object.assign(shadow.camera, {
    left: -extent, right: extent, bottom: -extent, top: extent, near: 0.5, far: 17,
  });
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias = 0.003;
  shadow.bias = -0.00008;
  shadow.radius = 3;
  shadow.intensity = 0.85;
  shadow.autoUpdate = false;
  shadow.needsUpdate = true;

  const casters: { mesh: THREE.Mesh; last: THREE.Matrix4; visible: boolean }[] = [];
  scene.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    if (mesh.castShadow) casters.push({ mesh, last: new THREE.Matrix4(), visible: false });
    const mat = mesh.material;
    if (mat instanceof THREE.MeshStandardMaterial && !mat.transparent && mat.metalness >= 0.3) {
      mat.onBeforeCompile = ceilingReflection;
    }
  });

  // Three updates world matrices before this callback. A camera orbit, a HUD
  // change or an animated teaching overlay doesn't invalidate the light's view.
  const previous = scene.onBeforeRender;
  // Ignore sub-texel drift at the end of a slide. Compare with the last
  // rendered shadow, so small movements still accumulate.
  const threshold = extent / resolution / 4;
  scene.onBeforeRender = () => {
    for (const entry of casters) {
      const { mesh, last } = entry;
      let visible = mesh.visible;
      for (let p = mesh.parent; visible && p; p = p.parent) visible = p.visible;
      if (visible !== entry.visible) {
        entry.visible = visible;
        shadow.needsUpdate = true;
      }
      if (!visible || shadow.needsUpdate) continue;
      const current = mesh.matrixWorld.elements;
      for (let i = 0; i < 16; i++) {
        if (Math.abs(last.elements[i] - current[i]) > threshold) {
          shadow.needsUpdate = true;
          break;
        }
      }
    }
    if (shadow.needsUpdate) {
      for (const entry of casters) entry.last.copy(entry.mesh.matrixWorld);
    }
  };

  return () => {
    scene.onBeforeRender = previous;
    scene.remove(sky, key, fill);
    shadow.dispose();
  };
}
