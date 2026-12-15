import { ok, type Result } from '../shared/errors';
import type { ThemePreference } from '../shared/model';
import type { PreferencesStoreInterface, UserPreferences, UserPreferencesPortInterface } from './interface';

const DEFAULT_PREFERENCES: UserPreferences = { theme: 'system' };

export class PreferencesStore implements PreferencesStoreInterface {
  readonly #port: UserPreferencesPortInterface;
  #preferences: UserPreferences = DEFAULT_PREFERENCES;
  #session = 0;
  readonly #listeners = new Set<() => void>();

  constructor(port: UserPreferencesPortInterface) {
    this.#port = port;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  getSnapshot = (): UserPreferences => this.#preferences;

  async start(): Promise<void> {
    const session = this.#session;
    const loaded = await this.#port.load();
    if (loaded.ok && session === this.#session) {
      this.#set(loaded.value);
    }
  }

  stop(): void {
    this.#session += 1;
    this.#set(DEFAULT_PREFERENCES);
  }

  setTheme(theme: ThemePreference): Result<void> {
    const saved = this.#port.save({ theme });
    if (!saved.ok) {
      return saved;
    }
    this.#set({ ...this.#preferences, theme });
    return ok(undefined);
  }

  #set(preferences: UserPreferences): void {
    this.#preferences = preferences;
    this.#listeners.forEach((listener) => listener());
  }
}
