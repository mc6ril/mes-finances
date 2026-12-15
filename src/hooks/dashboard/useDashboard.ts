import { useMemo } from 'react';
import { monthAvailable } from '@/core/budget/available';
import {
  commonMonthReport,
  dashboardContent,
  monthOverview,
  monthReport,
  spendingSlices,
} from '@/core/budget/overview';
import { balanceChartPoints } from '@/core/comptes/balances';
import { useDataset } from '@/hooks/useFinance';
import { usePeriod } from '@/hooks/usePeriod';

/** Données du tableau de bord du mois choisi : synthèse, bilan du mois, contenu saisi et graphiques. */
export const useDashboard = () => {
  const dataset = useDataset();
  const { month, today } = usePeriod();
  const overview = useMemo(() => monthOverview(dataset, month, today), [dataset, month, today]);
  const isCommon = dataset.settings.kind === 'commun';
  const report = useMemo(() => monthReport(dataset, month, today), [dataset, month, today]);
  const commonReport = useMemo(
    () => (isCommon ? commonMonthReport(dataset, month, today) : null),
    [isCommon, dataset, month, today],
  );
  const available = useMemo(() => monthAvailable(dataset, month, today), [dataset, month, today]);
  const slices = useMemo(() => spendingSlices(dataset, month), [dataset, month]);
  const content = useMemo(() => dashboardContent(dataset), [dataset]);
  const { mainAccount, date } = overview;
  const balancePoints = useMemo(
    () => (mainAccount ? balanceChartPoints(mainAccount, dataset.transactions, month, date) : []),
    [mainAccount, dataset.transactions, month, date],
  );
  return {
    dataset,
    month,
    overview,
    report,
    commonReport,
    available,
    slices,
    content,
    balancePoints,
    isCommon,
    hasTransactions: dataset.transactions.length > 0,
  };
};
