import { cacheName, PUBLIC_FILES, precacheList } from '@/pwa/precache';

describe('precacheList', () => {
  it('garde le build, index.html et les fichiers publics, sans doublon, cartes de sources ni service worker', () => {
    const list = precacheList(['index.html', 'assets/index-a1.js', 'assets/index-a1.js.map', 'sw.js']);

    expect(list).toEqual(['/assets/index-a1.js', ...PUBLIC_FILES]);
    expect(list).toContain('/index.html');
  });
});

describe('cacheName', () => {
  it('change avec la version ou un fichier, et seulement alors', () => {
    const v1 = cacheName('1.0.0', ['/index.html', '/assets/index-a1.js']);

    expect(cacheName('1.0.0', ['/index.html', '/assets/index-a1.js'])).toBe(v1);
    expect(cacheName('1.0.0', ['/index.html', '/assets/index-b2.js'])).not.toBe(v1);
    expect(cacheName('1.0.1', ['/index.html', '/assets/index-a1.js'])).not.toBe(v1);
    expect(v1).toMatch(/^mes-finances-[0-9a-f]{8}$/);
  });
});
