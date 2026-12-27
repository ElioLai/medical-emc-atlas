import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// Paint calls are inert in Node. Geometry, materials, transforms, visibility
// and the scene clock still use the production Three.js implementation.
export function stubCanvas() {
  const ctx = new Proxy({measureText: t => ({width: t.length * 12})}, {
    get: (obj, key) => obj[key] ?? (() => ctx),
  });
  globalThis.document = { createElement: () => ({getContext: () => ctx}) };
}

export async function loadScenes(...files) {
  const loader = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    configFile: false,
    server: {middlewareMode: true, hmr: false, watch: null},
    resolve: {alias: {'@data': fileURLToPath(new URL('../../data/', import.meta.url))}},
    optimizeDeps: {noDiscovery: true},
  });
  try {
    return await Promise.all(files.map(file => loader.ssrLoadModule('/src/' + file)));
  } finally {
    await loader.close();
  }
}
