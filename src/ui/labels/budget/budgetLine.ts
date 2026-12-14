import type { CategoryGroup } from '@/core/shared/model';

const GAP_LABELS: Record<CategoryGroup, string> = {
  revenu: 'écart',
  fixe: 'reste',
  plaisir: 'reste',
  epargne: 'à verser',
};

export const gapLabel = (group: CategoryGroup): string => GAP_LABELS[group];
