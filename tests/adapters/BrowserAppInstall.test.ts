import { BrowserAppInstall } from '@/adapters/browser/BrowserAppInstall';

class FakePromptEvent extends Event {
  prompt = vi.fn(async (): Promise<void> => {});

  constructor() {
    super('beforeinstallprompt', { cancelable: true });
  }
}

const start = (device: { standalone?: boolean; displayedAsApp?: boolean } = {}) => {
  const page = new EventTarget();
  const install = new BrowserAppInstall({
    page,
    standalone: device.standalone,
    displayedAsApp: device.displayedAsApp ?? false,
  });
  const listener = vi.fn();
  install.onChange(listener);
  return { page, install, listener };
};

describe('installation de l’app', () => {
  it('n’est pas proposée tant que le navigateur ne la permet pas', () => {
    expect(start().install.status()).toBe('unavailable');
  });

  it('est proposée dès que le navigateur la permet, sans sa propre invite', () => {
    const { page, install, listener } = start();
    const event = new FakePromptEvent();
    page.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(install.status()).toBe('available');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ouvre la fenêtre du navigateur une seule fois par invitation', async () => {
    const { page, install } = start();
    const event = new FakePromptEvent();
    page.dispatchEvent(event);
    await install.install();
    await install.install();
    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(install.status()).toBe('unavailable');
  });

  it('se fait à la main sur iPhone et iPad', () => {
    expect(start({ standalone: false }).install.status()).toBe('manual');
  });

  it.each([{ standalone: true }, { displayedAsApp: true }])(
    'est faite dans l’app installée (%o)',
    (device) => {
      expect(start(device).install.status()).toBe('installed');
    },
  );

  it('est faite dès que le navigateur le confirme', () => {
    const { page, install, listener } = start();
    page.dispatchEvent(new FakePromptEvent());
    page.dispatchEvent(new Event('appinstalled'));
    expect(install.status()).toBe('installed');
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
