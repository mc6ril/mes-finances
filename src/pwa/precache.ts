/**
 * Fichiers gardés sur l'appareil en plus de ceux du build. `index.html` y est toujours : Vite le
 * produit après les autres plugins, et c'est lui qui sert l'app hors ligne.
 */
export const PUBLIC_FILES = [
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
];

/**
 * Fichiers gardés sur l'appareil pour démarrer sans réseau : tout le build sauf les cartes de
 * sources, plus les fichiers publics. Le service worker lui-même n'y est pas : le navigateur le
 * revérifie à chaque ouverture.
 */
export const precacheList = (buildFiles: string[]): string[] => [
  ...buildFiles
    .filter((file) => !file.endsWith('.map') && file !== 'sw.js' && file !== 'index.html')
    .map((file) => `/${file}`)
    .sort(),
  ...PUBLIC_FILES,
];

/**
 * Nom du cache d'une version : il change avec la version de l'app ou dès qu'un fichier change (les
 * noms des fichiers du build portent leur empreinte, pas index.html). Un nouveau nom installe la
 * nouvelle version à côté de l'ancienne.
 */
export const cacheName = (version: string, files: string[]): string => {
  let hash = 0x811c9dc5;
  for (const char of [version, ...files].join('\n')) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0;
  }
  return `mes-finances-${hash.toString(16).padStart(8, '0')}`;
};
