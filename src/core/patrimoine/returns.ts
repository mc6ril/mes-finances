import { daysBetween, monthEnd } from '../shared/dates';
import type { Account, Cents, IsoDate, MonthKey } from '../shared/model';
import { sumCents } from '../shared/money';
import { accountFlows, accountPosition, type PatrimoineContext } from './patrimoine';

export type ReturnFigures = {
  startValue: Cents;
  endValue: Cents;
  netDeposits: Cents;
  interests: Cents;
  fees: Cents;
  gain: Cents;
  marketGain: Cents;
  averageCapital: Cents;
  rate: number | null;
  annualFeeRate: number | null;
};

export type PeriodReturn = ReturnFigures & { accountId: string };

type ExternalFlow = { date: IsoDate; amount: Cents };

const DAYS_PER_YEAR = 365;

const rates = (
  figures: Pick<ReturnFigures, 'gain' | 'fees' | 'averageCapital'>,
  from: IsoDate,
  to: IsoDate,
): Pick<ReturnFigures, 'rate' | 'annualFeeRate'> => {
  const days = daysBetween(from, to);
  if (days <= 0 || figures.averageCapital <= 0) {
    return { rate: null, annualFeeRate: null };
  }
  return {
    rate: figures.gain / figures.averageCapital,
    annualFeeRate: (figures.fees / figures.averageCapital) * (DAYS_PER_YEAR / days),
  };
};

const externalFlows = (account: Account, context: PatrimoineContext, from: IsoDate, to: IsoDate) => {
  const flows = accountFlows(account, context, to).filter((flow) => flow.date > from);
  const external: ExternalFlow[] = flows.map((flow) => ({
    date: flow.date,
    amount: flow.deposit - flow.withdrawal,
  }));
  if (account.openingDate > from && account.openingDate <= to) {
    external.push({ date: account.openingDate, amount: account.openingBalance });
  }
  return {
    external,
    interests: sumCents(flows.map((flow) => flow.interest)),
    fees: sumCents(flows.map((flow) => flow.fee)),
  };
};

const weightedCapital = (startValue: Cents, external: ExternalFlow[], from: IsoDate, to: IsoDate): Cents => {
  const days = daysBetween(from, to);
  if (days <= 0) {
    return startValue;
  }
  const weighted = external.reduce(
    (total, flow) => total + (flow.amount * daysBetween(flow.date, to)) / days,
    startValue,
  );
  return Math.round(weighted);
};

export const periodReturn = (
  account: Account,
  context: PatrimoineContext,
  from: IsoDate,
  to: IsoDate,
): PeriodReturn => {
  const startValue = accountPosition(account, context, from).value;
  const endValue = accountPosition(account, context, to).value;
  const { external, interests, fees } = externalFlows(account, context, from, to);
  const netDeposits = sumCents(external.map((flow) => flow.amount));
  const gain = endValue - startValue - netDeposits;
  const averageCapital = weightedCapital(startValue, external, from, to);
  const figures = { gain, fees, averageCapital };
  return {
    accountId: account.id,
    startValue,
    endValue,
    netDeposits,
    interests,
    fees,
    gain,
    marketGain: gain - interests + fees,
    averageCapital,
    ...rates(figures, from, to),
  };
};

export const totalReturn = (lines: PeriodReturn[], from: IsoDate, to: IsoDate): ReturnFigures => {
  const sum = (pick: (line: PeriodReturn) => Cents) => sumCents(lines.map(pick));
  const figures = {
    startValue: sum((line) => line.startValue),
    endValue: sum((line) => line.endValue),
    netDeposits: sum((line) => line.netDeposits),
    interests: sum((line) => line.interests),
    fees: sum((line) => line.fees),
    gain: sum((line) => line.gain),
    marketGain: sum((line) => line.marketGain),
    averageCapital: sum((line) => line.averageCapital),
  };
  return { ...figures, ...rates(figures, from, to) };
};

export const returnPeriod = (months: MonthKey[], date: IsoDate): { from: IsoDate; to: IsoDate } | null => {
  const first = months[0];
  if (!first) {
    return null;
  }
  const start = monthEnd(first);
  return { from: start < date ? start : date, to: date };
};
