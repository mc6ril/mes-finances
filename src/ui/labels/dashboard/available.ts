import type { MonthAvailable } from '@/core/budget/available';
import { monthEnd } from '@/core/shared/dates';
import { formatEurosRounded, monthLabel, monthName } from '@/core/shared/format';
import type { MonthKey } from '@/core/shared/model';

export const availableTitle = ({ phase, available }: MonthAvailable, month: MonthKey): string => {
  if (phase === 'en-cours') {
    return `Disponible jusqu’au ${Number(monthEnd(month).slice(8, 10))} ${monthName(month)}`;
  }
  if (phase === 'a-venir') {
    return `Disponible en ${monthLabel(month)}`;
  }
  return available < 0 ? `Dépassement en ${monthLabel(month)}` : `Non dépensé en ${monthLabel(month)}`;
};

export const perDayMessage = (perDay: number, daysLeft: number): string =>
  daysLeft === 1
    ? `Soit ${formatEurosRounded(perDay)} pour aujourd’hui, dernier jour du mois.`
    : `Soit environ ${formatEurosRounded(perDay)} par jour pendant les ${daysLeft} jours qui restent.`;

export const paceMessage = (ahead: number): string =>
  ahead >= 0
    ? `En avance de ${formatEurosRounded(ahead)} sur le rythme du mois`
    : `${formatEurosRounded(-ahead)} au-dessus du rythme du mois`;

export const paceSubtitle = (spent: number, expected: number): string =>
  `${formatEurosRounded(spent)} dépensés à ce jour ; à rythme régulier, tu en serais à ${formatEurosRounded(expected)}.`;
