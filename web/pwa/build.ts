import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const icons = [
  { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
  { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

// Only the production web build gets install metadata and a worker. Keep the
// portable HTML independent of a server, companion files and CacheStorage.
export function atlasPwa(): Plugin {
  let base: string;
  let source: string;
  return {
    name: 'atlas-pwa',
    apply: 'build',
    configResolved(config) {
      base = config.base;
      source = join(config.root, 'pwa');
    },
    transformIndexHtml() {
      return [
        { tag: 'link', attrs: { rel: 'manifest', href: base + 'manifest.json' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: base + 'apple-touch-icon.png' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#ffffff' } },
        { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'EMC Atlas' } },
      ];
    },
    generateBundle() {
      for (const fileName of new Set([...icons.map(i => i.src), 'apple-touch-icon.png'])) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(join(source, fileName)) });
      }
      const manifest = {
        id: base, scope: base, start_url: base, display: 'standalone',
        name: 'Medical EMC Atlas · 医疗 EMC 图谱', short_name: 'EMC Atlas',
        description: '医疗 EMC 标准对照与 3D 实验室 · Medical EMC standards and interactive 3D labs',
        lang: 'zh-CN', theme_color: '#ffffff', background_color: '#f6f7f9',
        categories: ['education', 'medical'], icons,
      };
      this.emitFile({ type: 'asset', fileName: 'manifest.json', source: JSON.stringify(manifest) });
    },
    writeBundle({ dir }, bundle) {
      if (!dir || !bundle['index.html']) this.error('Missing Atlas web entry point');
      // Read the final emitted bytes, including Vite's hashed JS/CSS references.
      // Exclude unrelated files in public/ and any source maps.
      const assets = Object.keys(bundle).filter(name => !name.endsWith('.map')).sort().map(name => {
        const digest = createHash('sha256').update(readFileSync(join(dir, name))).digest('base64');
        return [name === 'index.html' ? './' : name, 'sha256-' + digest];
      });
      const worker = readFileSync(join(source, 'worker.js'), 'utf8');
      const revision = createHash('sha256').update(worker).update(JSON.stringify(assets)).digest('hex').slice(0, 16);
      writeFileSync(join(dir, 'sw.js'),
        `const REVISION = '${revision}';\nconst ASSETS = ${JSON.stringify(assets)};\n${worker}`);
    },
  };
}
