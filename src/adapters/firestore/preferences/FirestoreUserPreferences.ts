import { doc, type Firestore, getDoc, setDoc } from 'firebase/firestore';
import { toSyncFailure } from '@/adapters/firestore/firestoreErrors';
import type { SyncMonitor } from '@/adapters/firestore/sync/SyncMonitor';
import type { UserPreferences, UserPreferencesPortInterface } from '@/core/preferences/interface';
import { ok, type Result } from '@/core/shared/errors';
import type { ThemePreference } from '@/core/shared/model';

const THEMES: ThemePreference[] = ['system', 'light', 'dark'];

const themeOf = (value: unknown): ThemePreference => THEMES.find((theme) => theme === value) ?? 'system';

/** users/{uid} : préférences de l'utilisateur, à côté du suivi de ses sauvegardes. */
export class FirestoreUserPreferences implements UserPreferencesPortInterface {
  readonly #db: Firestore;
  readonly #userId: string;
  readonly #monitor: SyncMonitor;

  constructor(db: Firestore, userId: string, monitor: SyncMonitor) {
    this.#db = db;
    this.#userId = userId;
    this.#monitor = monitor;
  }

  #ref() {
    return doc(this.#db, 'users', this.#userId);
  }

  async load(): Promise<Result<UserPreferences>> {
    try {
      const snapshot = await getDoc(this.#ref());
      return ok({ theme: themeOf(snapshot.data()?.theme) });
    } catch (error) {
      return toSyncFailure(error);
    }
  }

  save(patch: Partial<UserPreferences>): Result<void> {
    try {
      this.#monitor.track(setDoc(this.#ref(), patch, { merge: true }));
      return ok(undefined);
    } catch (error) {
      return toSyncFailure(error);
    }
  }
}
