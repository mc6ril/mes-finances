import { useMemo } from 'react';
import { monthBudgetPlan, provisionPerMonth } from '@/core/budget/budget';
import { budgetGroupsFor, budgetOf, budgetOriginOf, linesFor, yearBudgetOf } from '@/core/budget/overview';
import { budgetPrefill, isBudgetEmpty } from '@/core/budget/prefill';
import { commonBudgetPlan } from '@/core/commun/commonMonth';
import { commonMonthSummary } from '@/core/commun/household';
import type { MonthKey } from '@/core/shared/model';
import { useDataset } from '@/hooks/useFinance';
import { usePeriod } from '@/hooks/usePeriod';

/** Budget du mois affiché : lignes, répartition, budget et son origine, pré-remplissage, provision et groupes à saisir. */
export const useBudgetMonth = (month: MonthKey) => {
  const dataset = useDataset();
  const { currentMonth } = usePeriod();
  const { kind } = dataset.settings;
  const lines = useMemo(() => linesFor(dataset, month), [dataset, month]);
  const budget = useMemo(() => budgetOf(dataset, month), [dataset, month]);
  const origin = useMemo(() => budgetOriginOf(dataset, month), [dataset, month]);
  const prefill = useMemo(
    () => (isBudgetEmpty(budget) ? budgetPrefill(dataset, month) : null),
    [budget, dataset, month],
  );
  const provision = useMemo(
    () =>
      provisionPerMonth(
        yearBudgetOf(dataset, month.slice(0, 4)),
        dataset.categories,
        dataset.transactions,
        month,
        currentMonth,
      ),
    [dataset, month, currentMonth],
  );
  const isCommon = kind === 'commun';
  // Commun : enveloppe, report et autres entrées ; perso : les revenus prévus.
  const plan = useMemo(
    () =>
      isCommon
        ? commonBudgetPlan(commonMonthSummary(dataset, month), lines, provision)
        : monthBudgetPlan(lines, provision),
    [isCommon, dataset, month, lines, provision],
  );
  return {
    kind,
    isCommon,
    lines,
    plan,
    budget,
    origin,
    prefill,
    provision,
    groups: budgetGroupsFor(kind),
  };
};
