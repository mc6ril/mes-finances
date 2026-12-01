import { PiggyBank, Scale } from 'lucide-react';
import type { CommonMonthReport, MonthOverview } from '@/core/budget/overview';
import type { MonthKey } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import StatCard from '@/ui/components/molecules/cards/StatCard';
import { BalanceCard, BudgetGapCard } from '@/ui/components/organisms/dashboard/MonthCards';
import { resultLabel } from '@/ui/labels/dashboard/month';

type CommonStatsProps = { report: CommonMonthReport; overview: MonthOverview; month: MonthKey };

/** Le mois du commun : résultat de l'enveloppe, budget, épargne, solde. */
const CommonStats = ({ report, overview, month }: CommonStatsProps) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <StatCard
      label={resultLabel(report.phase)}
      icon={Scale}
      value={<Amount cents={report.result} signed colored />}
      hint={
        <>
          enveloppe <Amount cents={report.envelope} rounded />
          {report.otherInflows !== 0 && (
            <>
              {' '}
              + entrées <Amount cents={report.otherInflows} rounded />
            </>
          )}{' '}
          − épargne <Amount cents={report.saved} rounded /> − dépenses{' '}
          <Amount cents={report.expenses} rounded /> · reste cumulé{' '}
          <Amount cents={report.remaining} rounded />
        </>
      }
      info="Ce que l’enveloppe du mois a laissé une fois l’épargne et les dépenses payées. Le reste cumulé ajoute le report des mois précédents."
    />
    <BudgetGapCard {...report} />
    <StatCard
      label="Épargne du mois"
      icon={PiggyBank}
      value={<Amount cents={report.netSaved} signed />}
      hint={
        report.transferred
          ? 'Virée sur les comptes d’épargne'
          : report.phase === 'termine'
            ? 'Pas encore virée sur les comptes d’épargne'
            : 'À virer en fin de mois'
      }
      accent="text-positive-ink bg-positive-soft"
    />
    <BalanceCard
      phase={report.phase}
      month={month}
      balance={overview.balance}
      projectedBalance={overview.projectedBalance}
      isCommon
    />
  </div>
);

export default CommonStats;
