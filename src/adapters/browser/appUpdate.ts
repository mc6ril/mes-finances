/** Nouvelle version de l'app installée en arrière-plan, appliquée quand l'utilisateur recharge. */
export type AppUpdate = {
  isReady: () => boolean;
  onChange: (listener: () => void) => () => void;
  apply: () => void;
};

const noUpdate: AppUpdate = { isReady: () => false, onChange: () => () => {}, apply: () => {} };

/**
 * Enregistre le service worker (build seulement : en développement il garderait d'anciens
 * fichiers). Sans service worker, l'app fonctionne comme avant.
 */
export const registerAppUpdate = (enabled: boolean): AppUpdate => {
  if (!enabled || !('serviceWorker' in navigator)) {
    return noUpdate;
  }
  const listeners = new Set<() => void>();
  let waiting: ServiceWorker | null = null;
  const markReady = (worker: ServiceWorker) => {
    // Sans contrôleur, c'est la première installation, pas une mise à jour.
    if (!navigator.serviceWorker.controller) {
      return;
    }
    waiting = worker;
    for (const listener of listeners) {
      listener();
    }
  };

  void navigator.serviceWorker
    .register('/sw.js')
    .then((registration) => {
      if (registration.waiting) {
        markReady(registration.waiting);
      }
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        installing?.addEventListener('statechange', () => {
          if (installing.state === 'installed') {
            markReady(installing);
          }
        });
      });
      // Une app installée reste ouverte longtemps : on revérifie à chaque retour dessus.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          void registration.update().catch(() => {});
        }
      });
    })
    .catch(() => {});

  return {
    isReady: () => waiting !== null,
    onChange: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    apply: () => {
      if (!waiting) {
        return;
      }
      navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), {
        once: true,
      });
      waiting.postMessage('SKIP_WAITING');
    },
  };
};
