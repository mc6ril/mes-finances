import { PiggyBank } from 'lucide-react';
import type { MonthAvailable } from '@/core/budget/available';
import type { MonthOverview, MonthReport } from '@/core/budget/overview';
import type { MonthKey } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import StatCard from '@/ui/components/molecules/cards/StatCard';
import PaceChart from '@/ui/components/organisms/charts/PaceChart';
import AvailableCard from '@/ui/components/organisms/dashboard/AvailableCard';
import { BalanceCard } from '@/ui/components/organisms/dashboard/MonthCards';

type MonthStatsProps = {
  available: MonthAvailable;
  report: MonthReport;
  overview: MonthOverview;
  month: MonthKey;
  hasSavingsAccounts: boolean;
};

/** Le mois d'un espace perso : ce qui reste à dépenser, le rythme, puis le solde et l'épargne. */
const MonthStats = ({ available, report, overview, month, hasSavingsAccounts }: MonthStatsProps) => (
  <>
    <AvailableCard available={available} month={month} />
    <div className="flex flex-wrap gap-4">
      {available.hasPlan && available.pace && available.pace.envelope > 0 && (
        <PaceChart pace={available.pace} month={month} />
      )}
      <div className="grid min-w-0 flex-[1_1_18rem] grid-cols-1 content-start gap-4">
        <BalanceCard
          phase={report.phase}
          month={month}
          balance={overview.balance}
          projectedBalance={overview.projectedBalance}
        />
        {hasSavingsAccounts && (
          <StatCard
            label="Épargne du mois"
            icon={PiggyBank}
            value={<Amount cents={report.netSaved} />}
            hint={
              available.plannedSavings > 0 ? (
                <>
                  sur <Amount cents={available.plannedSavings} rounded /> prévus · versé moins retiré
                </>
              ) : (
                'Versé vers tes comptes d’épargne, moins les retraits'
              )
            }
            tone="positive"
          />
        )}
      </div>
    </div>
  </>
);

export default MonthStats;
