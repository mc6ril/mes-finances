import type { UserPreferences, UserPreferencesPortInterface } from '@/core/preferences/interface';
import { PreferencesStore } from '@/core/preferences/PreferencesStore';
import { fail, ok, type Result } from '@/core/shared/errors';

const fakePort = (
  loaded: Result<UserPreferences> = ok({ theme: 'dark' }),
  saved: Result<void> = ok(undefined),
) => {
  const saves: Partial<UserPreferences>[] = [];
  const port: UserPreferencesPortInterface = {
    load: async () => loaded,
    save: (patch) => {
      saves.push(patch);
      return saved;
    },
  };
  return { port, saves };
};

describe('préférences de l’utilisateur', () => {
  it('suit le système tant que rien n’est chargé', () => {
    const store = new PreferencesStore(fakePort().port);
    expect(store.getSnapshot()).toEqual({ theme: 'system' });
  });

  it('reprend les préférences enregistrées au démarrage et prévient l’interface', async () => {
    const store = new PreferencesStore(fakePort().port);
    const listener = vi.fn();
    store.subscribe(listener);
    await store.start();
    expect(store.getSnapshot()).toEqual({ theme: 'dark' });
    expect(listener).toHaveBeenCalled();
  });

  it('garde le système si le chargement échoue', async () => {
    const store = new PreferencesStore(fakePort(fail('sync-failed')).port);
    await store.start();
    expect(store.getSnapshot()).toEqual({ theme: 'system' });
  });

  it('applique un thème choisi tout de suite et l’enregistre', () => {
    const { port, saves } = fakePort();
    const store = new PreferencesStore(port);
    expect(store.setTheme('light')).toEqual({ ok: true, value: undefined });
    expect(store.getSnapshot()).toEqual({ theme: 'light' });
    expect(saves).toEqual([{ theme: 'light' }]);
  });

  it('garde le thème affiché si l’enregistrement échoue', () => {
    const store = new PreferencesStore(fakePort(ok({ theme: 'system' }), fail('sync-failed')).port);
    expect(store.setTheme('dark')).toMatchObject({ ok: false, error: { code: 'sync-failed' } });
    expect(store.getSnapshot()).toEqual({ theme: 'system' });
  });

  it('revient au système à la déconnexion, même si un chargement arrive après', async () => {
    const store = new PreferencesStore(fakePort().port);
    const loading = store.start();
    store.stop();
    await loading;
    expect(store.getSnapshot()).toEqual({ theme: 'system' });
  });
});
