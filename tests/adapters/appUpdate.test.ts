import { registerAppUpdate } from '@/adapters/browser/appUpdate';

class FakeWorker extends EventTarget {
  state: ServiceWorkerState;
  postMessage = vi.fn();

  constructor(state: ServiceWorkerState) {
    super();
    this.state = state;
  }

  become(state: ServiceWorkerState) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

class FakeRegistration extends EventTarget {
  installing: FakeWorker | null = null;
  waiting: FakeWorker | null = null;
  update = vi.fn(async (): Promise<void> => {});
}

class FakeServiceWorkers extends EventTarget {
  controller: object | null = {};
  registration = new FakeRegistration();
  register = vi.fn(async () => this.registration);
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const start = (prepare: (registration: FakeRegistration) => void = () => {}) => {
  const serviceWorkers = new FakeServiceWorkers();
  prepare(serviceWorkers.registration);
  const reload = vi.fn();
  const page = Object.assign(new EventTarget(), { visibilityState: 'visible' as const });
  const appUpdate = registerAppUpdate({ serviceWorkers, page, reload });
  return { appUpdate, serviceWorkers, registration: serviceWorkers.registration, reload };
};

describe('mise à jour de l’app', () => {
  it('applique la version en attente puis recharge quand elle a pris la main', async () => {
    const waiting = new FakeWorker('installed');
    const { appUpdate, serviceWorkers, registration, reload } = start((item) => {
      item.waiting = waiting;
    });
    await appUpdate.apply();
    expect(registration.update).not.toHaveBeenCalled();
    expect(waiting.postMessage).toHaveBeenCalledWith('SKIP_WAITING');
    expect(reload).not.toHaveBeenCalled();
    serviceWorkers.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('cherche une nouvelle version et attend la fin de son installation', async () => {
    const installing = new FakeWorker('installing');
    const { appUpdate, serviceWorkers, registration, reload } = start((item) => {
      item.update.mockImplementation(async () => {
        item.installing = installing;
      });
    });
    const applied = appUpdate.apply();
    await flush();
    expect(registration.update).toHaveBeenCalledTimes(1);
    expect(installing.postMessage).not.toHaveBeenCalled();
    installing.become('installed');
    await applied;
    expect(installing.postMessage).toHaveBeenCalledWith('SKIP_WAITING');
    serviceWorkers.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('recharge sans attendre si l’installation échoue', async () => {
    const installing = new FakeWorker('installing');
    const { appUpdate, reload } = start((item) => {
      item.installing = installing;
    });
    const applied = appUpdate.apply();
    await flush();
    installing.become('redundant');
    await applied;
    expect(installing.postMessage).not.toHaveBeenCalled();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('recharge si aucune nouvelle version n’est trouvée', async () => {
    const { appUpdate, reload } = start();
    await appUpdate.apply();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('recharge si la recherche échoue, hors ligne par exemple', async () => {
    const { appUpdate, reload } = start((item) => {
      item.update.mockRejectedValue(new TypeError('réseau'));
    });
    await appUpdate.apply();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('recharge sans service worker', async () => {
    const reload = vi.fn();
    const page = Object.assign(new EventTarget(), { visibilityState: 'visible' as const });
    await registerAppUpdate({ serviceWorkers: null, page, reload }).apply();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('signale une version installée en arrière-plan', async () => {
    const { appUpdate, registration } = start();
    const listener = vi.fn();
    appUpdate.onChange(listener);
    await flush();
    expect(appUpdate.isReady()).toBe(false);
    const installing = new FakeWorker('installing');
    registration.installing = installing;
    registration.dispatchEvent(new Event('updatefound'));
    installing.become('installed');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(appUpdate.isReady()).toBe(true);
  });
});
