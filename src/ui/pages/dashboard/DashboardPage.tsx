import { useDashboard } from '@/hooks/dashboard/useDashboard';
import PageHeader from '@/ui/components/molecules/PageHeader';
import BalanceChart from '@/ui/components/organisms/charts/BalanceChart';
import SpendingPie from '@/ui/components/organisms/charts/SpendingPie';
import Attention from '@/ui/components/organisms/dashboard/Attention';
import CommonStats from '@/ui/components/organisms/dashboard/CommonStats';
import GettingStarted from '@/ui/components/organisms/dashboard/GettingStarted';
import MonthStats from '@/ui/components/organisms/dashboard/MonthStats';
import { dashboardDescription } from '@/ui/labels/dashboard/month';

const DashboardPage = () => {
  const {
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
    hasTransactions,
  } = useDashboard();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tableau de bord" description={dashboardDescription(month, report.phase, isCommon)} />

      <Attention dataset={dataset} lines={overview.lines} />

      {!isCommon && content.isEmpty ? (
        <GettingStarted content={content} />
      ) : commonReport ? (
        <CommonStats report={commonReport} overview={overview} month={month} />
      ) : (
        <MonthStats
          available={available}
          report={report}
          overview={overview}
          month={month}
          hasSavingsAccounts={content.hasSavingsAccounts}
        />
      )}

      {!(content.isEmpty && !isCommon) && (
        <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-5">
          <BalanceChart points={balancePoints} hasTransactions={hasTransactions} isCommon={isCommon} />
          <SpendingPie slices={slices} month={month} />
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
