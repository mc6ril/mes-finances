import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { cacheName, precacheList } from './precache';

/** Produit `sw.js` au build, avec la liste des fichiers de cette version. Rien en développement. */
export const pwaPlugin = (version: string): Plugin => ({
  name: 'mes-finances-pwa',
  apply: 'build',
  generateBundle(_options, bundle) {
    const files = precacheList(Object.keys(bundle));
    const source = readFileSync(new URL('./sw.js', import.meta.url), 'utf8')
      .replace("'__CACHE__'", JSON.stringify(cacheName(version, files)))
      .replace('__PRECACHE__', JSON.stringify(files));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  },
});
