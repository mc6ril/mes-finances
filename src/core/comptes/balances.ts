import { addDays, addMonths, monthEnd, monthStart } from '../shared/dates';
import type { Account, Cents, IsoDate, MonthKey, Transaction, TransactionType } from '../shared/model';

/** Jour où l'opération touche le solde : la date de débit si elle existe (carte à débit différé). */
export const balanceDate = (transaction: Transaction): IsoDate => transaction.debitDate ?? transaction.date;

export const isCounted = (transaction: Transaction): boolean => transaction.status !== 'prevu';

/** Passée et cochée « vérifiée sur mon relevé ». */
export const isVerified = (transaction: Transaction): boolean =>
  transaction.status === 'realise' && transaction.verified === true;

/** Virement ou investissement : l'argent passe d'un compte à un autre (compte crédité à indiquer). */
export const isInternalMoveType = (type: TransactionType): boolean =>
  type === 'virement' || type === 'investissement';

export const isInternalMove = (transaction: Transaction): boolean => isInternalMoveType(transaction.type);

/** Avance d'un membre, ou opération marquée hors compte (revenu ou charge réglés ailleurs) : rien ne passe par le compte. */
export const isOutsideAccount = (transaction: Transaction): boolean =>
  transaction.imputation?.kind === 'avance' || transaction.imputation?.outside === true;

export const signedEffectOn = (accountId: string, transaction: Transaction): Cents => {
  if (isOutsideAccount(transaction)) {
    return 0;
  }
  if (transaction.accountId === accountId) {
    return transaction.amount;
  }
  if (transaction.counterpartAccountId === accountId && isInternalMove(transaction)) {
    return -transaction.amount;
  }
  return 0;
};

type BalanceOptions = { includePlanned?: boolean };

const isIncluded = (transaction: Transaction, options: BalanceOptions): boolean =>
  options.includePlanned === true || isCounted(transaction);

const effectsBetween = (
  account: Account,
  transactions: Transaction[],
  from: IsoDate,
  to: IsoDate,
  options: BalanceOptions,
): Cents[] =>
  transactions
    .filter((transaction) => balanceDate(transaction) >= from && balanceDate(transaction) <= to)
    .filter((transaction) => balanceDate(transaction) >= account.openingDate)
    .filter((transaction) => isIncluded(transaction, options))
    .map((transaction) => signedEffectOn(account.id, transaction))
    .filter((effect) => effect !== 0);

export const accountBalanceAt = (
  account: Account,
  transactions: Transaction[],
  date: IsoDate,
  options: BalanceOptions = {},
): Cents => {
  if (date < account.openingDate) {
    return 0;
  }
  return effectsBetween(account, transactions, account.openingDate, date, options).reduce(
    (balance, effect) => balance + effect,
    account.openingBalance,
  );
};

export type CashflowSummary = { opening: Cents; inflows: Cents; outflows: Cents; closing: Cents };

const balanceBefore = (
  account: Account,
  transactions: Transaction[],
  date: IsoDate,
  options: BalanceOptions,
): Cents => {
  if (date <= account.openingDate) {
    return account.openingBalance;
  }
  return accountBalanceAt(account, transactions, addDays(date, -1), options);
};

export const cashflowSummary = (
  account: Account,
  transactions: Transaction[],
  from: IsoDate,
  to: IsoDate,
  options: BalanceOptions = {},
): CashflowSummary => {
  if (to < account.openingDate) {
    return { opening: 0, inflows: 0, outflows: 0, closing: 0 };
  }
  const opening = balanceBefore(account, transactions, from, options);
  const effects = effectsBetween(account, transactions, from, to, options);
  const inflows = effects.filter((effect) => effect > 0).reduce((total, effect) => total + effect, 0);
  const outflows = effects.filter((effect) => effect < 0).reduce((total, effect) => total - effect, 0);
  return { opening, inflows, outflows, closing: opening + inflows - outflows };
};

export type PeriodPhase = 'past' | 'current' | 'future';

export const periodPhase = (from: IsoDate, to: IsoDate, today: IsoDate): PeriodPhase => {
  if (to < today) {
    return 'past';
  }
  if (from > today) {
    return 'future';
  }
  return 'current';
};

export type LivePosition = {
  opening: Cents;
  current: Cents;
  realised: Cents;
  planned: Cents;
  upcoming: Cents;
  projected: Cents;
};

export const livePosition = (
  account: Account,
  transactions: Transaction[],
  from: IsoDate,
  to: IsoDate,
): LivePosition => {
  if (to < account.openingDate) {
    return { opening: 0, current: 0, realised: 0, planned: 0, upcoming: 0, projected: 0 };
  }
  const opening = balanceBefore(account, transactions, from, {});
  const inRange = transactions.filter(
    (transaction) =>
      balanceDate(transaction) >= from &&
      balanceDate(transaction) <= to &&
      balanceDate(transaction) >= account.openingDate,
  );
  const totalOf = (keep: (transaction: Transaction) => boolean): Cents =>
    inRange.filter(keep).reduce((total, transaction) => total + signedEffectOn(account.id, transaction), 0);
  // Solde actuel : ce qui est vérifié sur le relevé ; « à venir » : passé non vérifié et prévu.
  const current = opening + totalOf(isVerified);
  const realised = totalOf((transaction) => transaction.status === 'realise' && !isVerified(transaction));
  const planned = totalOf((transaction) => transaction.status === 'prevu');
  const upcoming = realised + planned;
  return { opening, current, realised, planned, upcoming, projected: current + upcoming };
};

export type BalancePoint = { date: IsoDate; balance: Cents };

export const balanceSeries = (
  account: Account,
  transactions: Transaction[],
  from: IsoDate,
  to: IsoDate,
  options: BalanceOptions = {},
): BalancePoint[] => {
  const byDate = new Map<IsoDate, Cents>();
  transactions
    .filter(
      (transaction) =>
        balanceDate(transaction) >= from &&
        balanceDate(transaction) <= to &&
        balanceDate(transaction) >= account.openingDate,
    )
    .filter((transaction) => isIncluded(transaction, options))
    .forEach((transaction) => {
      byDate.set(
        balanceDate(transaction),
        (byDate.get(balanceDate(transaction)) ?? 0) + signedEffectOn(account.id, transaction),
      );
    });
  const points: BalancePoint[] = [];
  let balance = accountBalanceAt(account, transactions, addDays(from, -1), options);
  for (let date = from; date <= to; date = addDays(date, 1)) {
    if (date === account.openingDate) {
      balance = account.openingBalance;
    }
    balance += byDate.get(date) ?? 0;
    points.push({ date, balance });
  }
  return points;
};

/** Point de la courbe de solde : réel jusqu'à la date de référence, projection (prévus compris) ensuite. */
export type BalanceChartPoint = { date: IsoDate; reel: Cents | null; projete: Cents | null };

const CHART_MONTHS = 3;

/**
 * Courbe de solde du tableau de bord : les trois derniers mois jusqu'à la fin du mois affiché,
 * à partir de l'ouverture du compte si elle est plus récente. Les deux séries se rejoignent à `date`.
 */
export const balanceChartPoints = (
  account: Account,
  transactions: Transaction[],
  month: MonthKey,
  date: IsoDate,
): BalanceChartPoint[] => {
  const windowStart = monthStart(addMonths(month, 1 - CHART_MONTHS));
  const from = [windowStart, account.openingDate].sort().at(-1) ?? windowStart;
  const to = monthEnd(month);
  const real = balanceSeries(account, transactions, from, to);
  const projected = balanceSeries(account, transactions, from, to, { includePlanned: true });
  return real.map((point, index) => ({
    date: point.date,
    reel: point.date <= date ? point.balance : null,
    projete: point.date >= date ? (projected[index]?.balance ?? null) : null,
  }));
};
