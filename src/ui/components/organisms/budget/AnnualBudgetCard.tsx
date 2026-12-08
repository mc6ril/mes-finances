import { CalendarClock } from 'lucide-react';
import { type AnnualLine, annualLines } from '@/core/budget/budget';
import { yearBudgetOf, yearBudgetOriginOf } from '@/core/budget/overview';
import { parseMonthKey } from '@/core/shared/dates';
import type { Cents, MonthKey, WorkspaceKind } from '@/core/shared/model';
import { useDataset, useFinanceUseCases } from '@/hooks/useFinance';
import { useIsMobile } from '@/hooks/useIsMobile';
import { usePeriod } from '@/hooks/usePeriod';
import { useReport } from '@/hooks/useReport';
import Amount from '@/ui/components/atoms/Amount';
import Badge from '@/ui/components/atoms/Badge';
import ProgressBar from '@/ui/components/atoms/ProgressBar';
import Text from '@/ui/components/atoms/Text';
import Card from '@/ui/components/molecules/cards/Card';
import DescriptionList from '@/ui/components/molecules/DescriptionList';
import ExpandableItem from '@/ui/components/molecules/ExpandableItem';
import EmptyState from '@/ui/components/molecules/feedback/EmptyState';
import MoneyInput from '@/ui/components/molecules/form/MoneyInput';
import { groupLabel } from '@/ui/constants';
import { STATUS_BADGE, STATUS_TONE } from './budgetStatus';

type RemainingProps = { line: AnnualLine };

const Remaining = ({ line }: RemainingProps) => {
  if (line.planned === 0 && line.actual === 0) {
    return (
      <Text as="span" variant="caption">
        —
      </Text>
    );
  }
  return <Amount cents={line.remaining} signed colored />;
};

type AnnualListProps = {
  lines: AnnualLine[];
  yearKey: string;
  onPlan: (line: AnnualLine, cents: Cents) => void;
};

/** Téléphone : le reste et la progression ; le budget de l'année et la provision à l'ouverture. */
const AnnualList = ({ lines, yearKey, onPlan }: AnnualListProps) => (
  <ul className="divide-y divide-line px-4">
    {lines.map((line) => {
      const badge = STATUS_BADGE[line.status];
      return (
        <ExpandableItem
          key={line.categoryId}
          summary={
            <>
              <div className="flex items-baseline justify-between gap-3">
                <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <Text as="span" className="font-medium">
                    {line.name}
                  </Text>
                  {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
                </span>
                <Text as="span" variant="small" className="shrink-0">
                  reste <Remaining line={line} />
                </Text>
              </div>
              <ProgressBar
                value={line.progress}
                tone={STATUS_TONE[line.status]}
                label={`Progression ${line.name}`}
                className="mt-2"
              />
              <Text variant="small" className="mt-1">
                <Amount cents={line.actual} /> sur <Amount cents={line.planned} />
              </Text>
            </>
          }
        >
          <DescriptionList
            items={[
              {
                label: 'Budget de l’année',
                value: (
                  <MoneyInput
                    key={`${yearKey}-${line.categoryId}-${line.planned}`}
                    cents={line.planned}
                    label={`Budget annuel ${line.name}`}
                    onCommit={(cents: Cents) => onPlan(line, cents)}
                    className="ml-auto w-28"
                  />
                ),
              },
              ...(line.upcoming > 0
                ? [{ label: 'À venir', value: <Amount cents={line.upcoming} signed /> }]
                : []),
              { label: 'Provision / mois', value: <Amount cents={line.monthlyProvision} /> },
            ]}
          />
        </ExpandableItem>
      );
    })}
  </ul>
);

const annualSubtitle = (origin: string | null, kind: WorkspaceKind): string => {
  const base = `Dépenses ponctuelles suivies sur l’année, hors du budget mensuel des ${groupLabel('plaisir', kind).toLowerCase()}`;
  if (origin) {
    return `${base} · montants repris de ${origin}, modifiables pour cette année`;
  }
  return base;
};

type AnnualBudgetCardProps = { month: MonthKey };

const AnnualBudgetCard = ({ month }: AnnualBudgetCardProps) => {
  const year = parseMonthKey(month).year;
  const dataset = useDataset();
  const finance = useFinanceUseCases();
  const report = useReport();
  const isMobile = useIsMobile();
  const { currentMonth } = usePeriod();
  const yearKey = String(year);
  const lines = annualLines({
    yearBudget: yearBudgetOf(dataset, yearKey),
    categories: dataset.categories,
    transactions: dataset.transactions,
    month,
    currentMonth,
  });
  const planned = lines.reduce((total, line) => total + line.planned, 0);
  const actual = lines.reduce((total, line) => total + line.actual, 0);
  return (
    <Card
      title={`Budgets annuels ${year}`}
      subtitle={annualSubtitle(yearBudgetOriginOf(dataset, yearKey), dataset.settings.kind)}
      padded={false}
      action={
        <Text variant="small">
          Dépensé <Amount cents={actual} className="font-semibold text-ink-strong" /> / prévu{' '}
          <Amount cents={planned} />
        </Text>
      }
    >
      {lines.length === 0 ? (
        <div className="px-4 pb-5 sm:px-5">
          <EmptyState
            icon={CalendarClock}
            title="Aucune catégorie annuelle"
            description="Dans Paramètres → Catégories et règles, passe une catégorie en « Annuel » pour la suivre sur l’année."
          />
        </div>
      ) : isMobile ? (
        <AnnualList
          lines={lines}
          yearKey={yearKey}
          onPlan={(line, cents) =>
            void report(finance.setYearBudgetLine(yearKey, line.categoryId, cents, line.name))
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="table-base min-w-160">
            <thead>
              <tr>
                <th className="w-[30%]">Catégorie</th>
                <th className="w-32 text-right">Budget de l’année</th>
                <th className="text-right">Dépensé</th>
                <th className="text-right">Reste</th>
                <th className="w-40">Progression</th>
                <th className="text-right">Provision / mois</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => (
                <tr key={line.categoryId}>
                  <td>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Text as="span" className="font-medium">
                        {line.name}
                      </Text>
                      {STATUS_BADGE[line.status] && (
                        <Badge tone={STATUS_BADGE[line.status]?.tone}>
                          {STATUS_BADGE[line.status]?.label}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td>
                    <MoneyInput
                      key={`${yearKey}-${line.categoryId}-${line.planned}`}
                      cents={line.planned}
                      label={`Budget annuel ${line.name}`}
                      onCommit={(cents: Cents) =>
                        void report(finance.setYearBudgetLine(yearKey, line.categoryId, cents, line.name))
                      }
                      className="ml-auto w-28"
                    />
                  </td>
                  <td className="text-right">
                    <Amount cents={line.actual} />
                    {line.upcoming > 0 && (
                      <Text variant="caption">
                        + <Amount cents={line.upcoming} /> prévu
                      </Text>
                    )}
                  </td>
                  <td className="text-right">
                    <Remaining line={line} />
                  </td>
                  <td>
                    <ProgressBar
                      value={line.progress}
                      tone={STATUS_TONE[line.status]}
                      label={`Progression ${line.name}`}
                    />
                  </td>
                  <td className="text-right">
                    <Amount cents={line.monthlyProvision} className="text-xs text-ink-muted" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default AnnualBudgetCard;
