import type { Result } from '../shared/errors';
import type { ThemePreference } from '../shared/model';

/** Préférences propres à chaque utilisateur, sur tous ses appareils, quel que soit l'espace ouvert. */
export type UserPreferences = { theme: ThemePreference };

export interface UserPreferencesPortInterface {
  load(): Promise<Result<UserPreferences>>;
  /** Enregistre en arrière-plan (fonctionne hors ligne, envoyé au retour du réseau). */
  save(patch: Partial<UserPreferences>): Result<void>;
}

export interface PreferencesStoreInterface {
  subscribe(listener: () => void): () => void;
  getSnapshot(): UserPreferences;
  start(): Promise<void>;
  stop(): void;
  setTheme(theme: ThemePreference): Result<void>;
}
