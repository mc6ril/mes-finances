import { PiggyBank, Scale } from 'lucide-react';
import type { MonthOverview, MonthReport } from '@/core/budget/overview';
import type { MonthKey } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import StatCard from '@/ui/components/molecules/cards/StatCard';
import { BalanceCard, BudgetGapCard } from '@/ui/components/organisms/dashboard/MonthCards';
import { resultLabel } from '@/ui/labels/dashboard/month';

type MonthStatsProps = {
  report: MonthReport;
  overview: MonthOverview;
  month: MonthKey;
  hasSavingsAccounts: boolean;
};

/** Le mois d'un espace perso : résultat, budget, épargne nette, solde. */
const MonthStats = ({ report, overview, month, hasSavingsAccounts }: MonthStatsProps) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <StatCard
      label={resultLabel(report.phase)}
      icon={Scale}
      value={<Amount cents={report.result} signed colored />}
      hint={
        <>
          revenus <Amount cents={report.revenus} rounded /> · dépenses{' '}
          <Amount cents={report.depenses} rounded />
        </>
      }
      info="Revenus moins dépenses du mois, à la date d’achat comme le Budget. L’épargne n’est pas une dépense."
    />
    <BudgetGapCard {...report} />
    {hasSavingsAccounts && (
      <StatCard
        label="Épargne nette"
        icon={PiggyBank}
        value={<Amount cents={report.netSaved} signed />}
        hint="Versé vers tes comptes d’épargne, moins les retraits"
        accent="text-positive-ink bg-positive-soft"
      />
    )}
    <BalanceCard
      phase={report.phase}
      month={month}
      balance={overview.balance}
      projectedBalance={overview.projectedBalance}
    />
  </div>
);

export default MonthStats;
