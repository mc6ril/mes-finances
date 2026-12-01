import type { MonthPhase } from '@/core/budget/overview';
import { monthEnd } from '@/core/shared/dates';
import { formatDateFr, monthLabel } from '@/core/shared/format';
import type { Cents, MonthKey } from '@/core/shared/model';

const PHASE_WORDS: Record<MonthPhase, string> = {
  'en-cours': 'en cours',
  termine: 'terminé',
  'a-venir': 'à venir',
};

export const dashboardDescription = (month: MonthKey, phase: MonthPhase, isCommon = false): string =>
  isCommon
    ? `Votre mois de ${monthLabel(month)}, ${PHASE_WORDS[phase]} · compte commun.`
    : `Ton mois de ${monthLabel(month)}, ${PHASE_WORDS[phase]}.`;

export const resultLabel = (phase: MonthPhase): string =>
  phase === 'termine' ? 'Résultat du mois' : 'Résultat à date';

/** `gap` = budget mensuel − dépenses mensuelles. */
export const budgetGapLabel = (phase: MonthPhase, gap: Cents): string => {
  if (gap < 0) {
    return 'Budget dépassé de';
  }
  return phase === 'termine' ? 'Sous le budget de' : 'Reste à dépenser';
};

export const balanceLabel = (phase: MonthPhase, month: MonthKey, isCommon = false): string => {
  if (phase === 'termine') {
    return `Solde au ${formatDateFr(monthEnd(month))}`;
  }
  return isCommon ? 'Solde du compte commun' : 'Solde du compte courant';
};
