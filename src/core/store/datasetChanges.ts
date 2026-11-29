import { COLLECTION_NAMES, itemKey } from '../shared/collections';
import type { CollectionName, Dataset } from '../shared/model';
import type { CollectionItem } from './interface';

export type CollectionChanges<C extends CollectionName> = { put: CollectionItem<C>[]; remove: string[] };

export type DatasetChanges = { [C in CollectionName]?: CollectionChanges<C> };

const byKey = (collection: CollectionName, items: object[]): Map<string, string> =>
  new Map(items.map((item) => [itemKey(collection, item), JSON.stringify(item)]));

/**
 * Éléments ajoutés, modifiés ou retirés entre deux états d'un espace. Écrire seulement ceux-là
 * laisse intact ce qu'un autre appareil a enregistré entre-temps.
 */
export const datasetChanges = (before: Dataset, after: Dataset): DatasetChanges => {
  const changes: Record<string, { put: object[]; remove: string[] }> = {};
  for (const collection of COLLECTION_NAMES) {
    const previous = byKey(collection, (before[collection] ?? []) as object[]);
    const next = (after[collection] ?? []) as object[];
    const put = next.filter((item) => previous.get(itemKey(collection, item)) !== JSON.stringify(item));
    const kept = new Set(next.map((item) => itemKey(collection, item)));
    const remove = [...previous.keys()].filter((key) => !kept.has(key));
    if (put.length > 0 || remove.length > 0) {
      changes[collection] = { put, remove };
    }
  }
  return changes as DatasetChanges;
};
