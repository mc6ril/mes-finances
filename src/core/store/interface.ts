import type { Result } from '../shared/errors';
import type { AuditAction, CollectionName, Dataset, Settings } from '../shared/model';
import type { DatasetChanges } from './datasetChanges';

export type CollectionItem<C extends CollectionName> = Dataset[C][number];

export type DatasetListener = (dataset: Dataset) => void;

/** Persistance d'un espace de suivi. */
export interface FinanceRepositoryInterface {
  load(): Promise<Result<Dataset | null>>;
  /** Données modifiées ailleurs (autre appareil, autre membre) ; renvoie de quoi arrêter l'écoute. */
  watch(listener: DatasetListener): () => void;
  saveSettings(settings: Settings): Promise<Result<void>>;
  put<C extends CollectionName>(collection: C, items: CollectionItem<C>[]): Promise<Result<void>>;
  remove(collection: CollectionName, keys: string[]): Promise<Result<void>>;
  replaceAll(dataset: Dataset): Promise<Result<void>>;
  /**
   * Passe l'espace à une nouvelle version du schéma en n'écrivant que les éléments convertis, en un
   * seul lot avec les réglages et la version : ce qu'un autre appareil a écrit reste en place.
   */
  migrate(changes: DatasetChanges, settings: Settings, schemaVersion: number): Promise<Result<void>>;
  destroy(): Promise<Result<void>>;
  close(): Promise<void>;
}

export type AuditLog = { action: AuditAction; entity: string; summary: string };

/** Accès des cas d'usage aux données de l'espace actif, chaque écriture étant journalisée. */
export interface FinanceGatewayInterface {
  currentDataset(): Dataset | null;
  upsert<C extends CollectionName>(
    collection: C,
    items: CollectionItem<C>[],
    log: AuditLog,
  ): Promise<Result<void>>;
  remove(collection: CollectionName, keys: string[], log: AuditLog): Promise<Result<void>>;
  updateSettings(patch: Partial<Settings>, log: AuditLog | null): Promise<Result<void>>;
  restore(dataset: Dataset, log: AuditLog): Promise<Result<void>>;
}
