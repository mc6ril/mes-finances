import type { BrokerRowStatus } from '@/core/patrimoine/brokerImport';
import { formatEuros } from '@/core/shared/format';
import type { Cents } from '@/core/shared/model';

export const INVALID_VALUE = 'Valeur actuelle invalide (ex. 1 250,00).';

const s = (count: number): string => (count > 1 ? 's' : '');

/** Message après import : mouvements ajoutés et saisies manuelles remplacées. */
export const importedMessage = (count: number, replaced: number): string => {
  const added = count === 0 ? 'Compte mis à jour' : `${count} mouvement${s(count)} importé${s(count)}`;
  return replaced === 0 ? added : `${added}, ${replaced} saisie${s(replaced)} remplacée${s(replaced)}`;
};

export const importButtonLabel = (count: number): string => `Importer ${count} mouvement${s(count)}`;

export const replaceManualLabel = (count: number, total: Cents): string =>
  `Remplacer ${count} frais ou dividende${s(count)} saisi${s(count)} à la main (${formatEuros(total)})`;

export const STATUS_LABELS: Record<BrokerRowStatus, string | null> = {
  nouveau: null,
  'deja-importe': 'Déjà importé',
  'deja-saisi': 'Déjà saisi depuis le compte courant',
};
