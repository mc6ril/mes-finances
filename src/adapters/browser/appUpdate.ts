/** Nouvelle version de l'app installée en arrière-plan, appliquée quand l'utilisateur recharge. */
export type AppUpdate = {
  isReady: () => boolean;
  onChange: (listener: () => void) => () => void;
  /** Applique la version en attente, ou en cherche une, puis recharge la page dans tous les cas. */
  apply: () => Promise<void>;
};

type EventSource = {
  addEventListener(type: string, listener: () => void, options?: { once: boolean }): void;
};

type UpdateWorker = EventSource & {
  readonly state: ServiceWorkerState;
  postMessage(message: string): void;
};

type UpdateRegistration = EventSource & {
  readonly installing: UpdateWorker | null;
  readonly waiting: UpdateWorker | null;
  update(): Promise<unknown>;
};

type AppUpdateBrowser = {
  /** `null` : pas de service worker (développement, navigateur sans prise en charge). */
  serviceWorkers:
    | (EventSource & {
        readonly controller: object | null;
        register(url: string): Promise<UpdateRegistration>;
      })
    | null;
  page: EventSource & { readonly visibilityState: DocumentVisibilityState };
  reload: () => void;
};

const installationEnd = (worker: UpdateWorker): Promise<void> =>
  new Promise((resolve) => {
    const check = () => {
      if (worker.state !== 'installing') {
        resolve();
      }
    };
    worker.addEventListener('statechange', check);
    check();
  });

const findUpdate = async (registration: UpdateRegistration): Promise<UpdateWorker | null> => {
  if (registration.waiting) {
    return registration.waiting;
  }
  await registration.update().catch(() => {});
  const worker = registration.installing ?? registration.waiting;
  if (!worker) {
    return null;
  }
  await installationEnd(worker);
  return worker.state === 'installed' ? worker : null;
};

/** Enregistre le service worker. Sans lui, l'app fonctionne comme avant. */
export const registerAppUpdate = ({ serviceWorkers, page, reload }: AppUpdateBrowser): AppUpdate => {
  if (!serviceWorkers) {
    return { isReady: () => false, onChange: () => () => {}, apply: async () => reload() };
  }
  const listeners = new Set<() => void>();
  let ready = false;
  const markReady = () => {
    // Sans contrôleur, c'est la première installation, pas une mise à jour.
    if (!serviceWorkers.controller) {
      return;
    }
    ready = true;
    for (const listener of listeners) {
      listener();
    }
  };

  const registered = serviceWorkers.register('/sw.js').catch(() => null);
  void registered.then((registration) => {
    if (!registration) {
      return;
    }
    if (registration.waiting) {
      markReady();
    }
    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      installing?.addEventListener('statechange', () => {
        if (installing.state === 'installed') {
          markReady();
        }
      });
    });
    // Une app installée reste ouverte longtemps : on revérifie à chaque retour dessus.
    page.addEventListener('visibilitychange', () => {
      if (page.visibilityState === 'visible') {
        void registration.update().catch(() => {});
      }
    });
  });

  return {
    isReady: () => ready,
    onChange: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    apply: async () => {
      const registration = await registered;
      const worker = registration && (await findUpdate(registration));
      if (!worker) {
        reload();
        return;
      }
      serviceWorkers.addEventListener('controllerchange', reload, { once: true });
      worker.postMessage('SKIP_WAITING');
    },
  };
};
