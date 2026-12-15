import { type BudgetLine, groupTotal, monthTotals, provisionPerMonth } from '@/core/budget/budget';
import { linesFor, type MonthPhase, monthPhase, yearBudgetOf } from '@/core/budget/overview';
import { monthEnd, monthKeyOf } from '@/core/shared/dates';
import type { Cents, Dataset, IsoDate, MonthKey, Transaction } from '@/core/shared/model';

export type PacePoint = { day: number; spent: Cents | null; pace: Cents };

/** Dépenses courantes (personnelles mensuelles et non catégorisées) face au rythme régulier de leur enveloppe. */
export type MonthPace = {
  spent: Cents;
  envelope: Cents;
  expected: Cents;
  ahead: Cents;
  points: PacePoint[];
};

export type MonthAvailable = {
  phase: MonthPhase;
  hasPlan: boolean;
  plannedIncome: Cents;
  plannedSavings: Cents;
  provision: Cents;
  fixedToCome: Cents;
  spent: Cents;
  available: Cents;
  daysLeft: number;
  perDay: Cents | null;
  pace: MonthPace | null;
};

const dayOf = (date: IsoDate): number => Number(date.slice(8, 10));

const dateIn = (month: MonthKey, day: number): IsoDate => `${month}-${String(day).padStart(2, '0')}`;

const fixedToComeOf = (lines: BudgetLine[]): Cents =>
  lines
    .filter((line) => line.group === 'fixe')
    .reduce((total, line) => total + Math.max(0, line.available - line.actual), 0);

const currentSpendingUntil = (dataset: Dataset, month: MonthKey, date: IsoDate): Cents => {
  const until = dataset.transactions.filter((transaction: Transaction) => transaction.date <= date);
  const totals = monthTotals(until, dataset.categories, month);
  return totals.plaisirMensuel + totals.nonCategorise;
};

const paceOf = (dataset: Dataset, month: MonthKey, today: IsoDate, available: Cents): MonthPace => {
  const days = dayOf(monthEnd(month));
  const elapsed = dayOf(today);
  const spent = currentSpendingUntil(dataset, month, today);
  const envelope = spent + available;
  const paceAt = (day: number): Cents => Math.round((envelope * day) / days);
  const points = Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const spentThen = day <= elapsed ? currentSpendingUntil(dataset, month, dateIn(month, day)) : null;
    return { day, spent: spentThen, pace: paceAt(day) };
  });
  const expected = paceAt(elapsed);
  return { spent, envelope, expected, ahead: expected - spent, points };
};

/**
 * Ce qui reste à dépenser dans le mois, sur la base du Budget : revenus prévus − épargne prévue −
 * provision des budgets annuels − dépenses fixes encore à payer − déjà dépensé hors budgets annuels.
 */
export const monthAvailable = (dataset: Dataset, month: MonthKey, today: IsoDate): MonthAvailable => {
  const phase = monthPhase(month, today);
  const lines = linesFor(dataset, month);
  const totals = monthTotals(dataset.transactions, dataset.categories, month);
  const plannedIncome = groupTotal(lines, 'revenu', 'available');
  const plannedSavings = groupTotal(lines, 'epargne', 'available');
  const provision = provisionPerMonth(
    yearBudgetOf(dataset, month.slice(0, 4)),
    dataset.categories,
    dataset.transactions,
    month,
    monthKeyOf(today),
  );
  const fixedToCome = fixedToComeOf(lines);
  const spent = groupTotal(lines, 'fixe', 'actual') + totals.plaisirMensuel + totals.nonCategorise;
  const available = plannedIncome - plannedSavings - provision - fixedToCome - spent;
  const daysLeft = phase === 'en-cours' ? dayOf(monthEnd(month)) - dayOf(today) + 1 : 0;
  const perDay = phase === 'en-cours' && available > 0 ? Math.floor(available / daysLeft) : null;
  return {
    phase,
    hasPlan: plannedIncome > 0,
    plannedIncome,
    plannedSavings,
    provision,
    fixedToCome,
    spent,
    available,
    daysLeft,
    perDay,
    pace: phase === 'en-cours' ? paceOf(dataset, month, today, available) : null,
  };
};
