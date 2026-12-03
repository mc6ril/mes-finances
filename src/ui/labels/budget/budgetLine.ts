import type { CategoryGroup } from '@/core/shared/model';

/** Mot devant l'écart d'une ligne de budget : un revenu au-delà du prévu n'est pas un reste. */
export const gapLabel = (group: CategoryGroup): string => (group === 'revenu' ? 'écart' : 'reste');
