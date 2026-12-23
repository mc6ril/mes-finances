export type AppInstallStatus = 'installed' | 'available' | 'manual' | 'unavailable';

export interface AppInstallInterface {
  status(): AppInstallStatus;
  onChange(listener: () => void): () => void;
  install(): Promise<void>;
}

type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

type AppInstallBrowser = {
  page: Pick<EventTarget, 'addEventListener'>;
  standalone: boolean | undefined;
  displayedAsApp: boolean;
};

const isInstallPrompt = (event: Event): event is InstallPromptEvent =>
  'prompt' in event && typeof event.prompt === 'function';

export class BrowserAppInstall implements AppInstallInterface {
  #listeners = new Set<() => void>();
  #prompt: InstallPromptEvent | null = null;
  #installed: boolean;
  #manual: boolean;

  constructor({ page, standalone, displayedAsApp }: AppInstallBrowser) {
    this.#installed = displayedAsApp || standalone === true;
    this.#manual = standalone !== undefined;
    page.addEventListener('beforeinstallprompt', (event) => {
      if (isInstallPrompt(event)) {
        event.preventDefault();
        this.#prompt = event;
        this.#notify();
      }
    });
    page.addEventListener('appinstalled', () => {
      this.#installed = true;
      this.#prompt = null;
      this.#notify();
    });
  }

  status(): AppInstallStatus {
    if (this.#installed) {
      return 'installed';
    }
    if (this.#prompt) {
      return 'available';
    }
    return this.#manual ? 'manual' : 'unavailable';
  }

  onChange(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  async install(): Promise<void> {
    const prompt = this.#prompt;
    if (!prompt) {
      return;
    }
    this.#prompt = null;
    this.#notify();
    await prompt.prompt();
  }

  #notify(): void {
    for (const listener of this.#listeners) {
      listener();
    }
  }
}

const iosStandalone = (): boolean | undefined =>
  'standalone' in navigator ? navigator.standalone === true : undefined;

export const createBrowserAppInstall = (): BrowserAppInstall =>
  new BrowserAppInstall({
    page: window,
    standalone: iosStandalone(),
    displayedAsApp: window.matchMedia('(display-mode: standalone)').matches,
  });
