import { formatDateFr, formatRate } from '@/core/shared/format';
import type { IsoDate } from '@/core/shared/model';

export const returnsSubtitle = (from: IsoDate, to: IsoDate): string =>
  `Du ${formatDateFr(from)} au ${formatDateFr(to)} · hors argent versé ou retiré`;

export const rateLabel = (rate: number | null): string => {
  if (rate === null) {
    return '—';
  }
  return formatRate(rate);
};
