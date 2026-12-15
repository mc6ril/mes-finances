import { Check, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { MonthAvailable } from '@/core/budget/available';
import type { Cents, MonthKey } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import Text from '@/ui/components/atoms/Text';
import Card from '@/ui/components/molecules/cards/Card';
import { cx } from '@/ui/design-system/cx';
import { availableTitle, paceMessage, perDayMessage } from '@/ui/labels/dashboard/available';

type Step = { label: string; cents: Cents; color: string };

const stepsOf = (available: MonthAvailable): Step[] => [
  { label: 'Épargne prévue', cents: available.plannedSavings, color: 'bg-accent' },
  { label: 'Dépenses fixes à venir', cents: available.fixedToCome, color: 'bg-line-heavy' },
  { label: 'Mis de côté pour les budgets annuels', cents: available.provision, color: 'bg-line-strong' },
  { label: 'Déjà dépensé ce mois-ci', cents: available.spent, color: 'bg-warning-bright' },
];

const share = (cents: Cents, total: Cents): string => `${Math.max(0, (cents / total) * 100)}%`;

const Row = ({
  label,
  color,
  children,
  strong = false,
}: {
  label: string;
  color?: string;
  children: ReactNode;
  strong?: boolean;
}) => (
  <div
    className={cx(
      'flex items-center justify-between gap-3 border-b border-line-soft py-2.5 text-sm',
      strong && 'font-semibold',
    )}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      {color && <span className={cx('size-2.5 shrink-0 rounded-sm', color)} aria-hidden />}
      {label}
    </span>
    {children}
  </div>
);

const NoPlan = () => (
  <Card title="Disponible ce mois-ci">
    <Text variant="muted">
      Prévois tes revenus et tes budgets du mois pour voir ce qu’il te reste à dépenser.{' '}
      <Link to="/budget" className="font-medium text-accent-ink hover:underline">
        Ouvrir le Budget
      </Link>
    </Text>
  </Card>
);

type AvailableCardProps = { available: MonthAvailable; month: MonthKey };

/** Ce qui reste à dépenser dans le mois, et le calcul qui y mène, sur la base du Budget. */
const AvailableCard = ({ available, month }: AvailableCardProps) => {
  if (!available.hasPlan) {
    return <NoPlan />;
  }
  const steps = stepsOf(available);
  const { pace, perDay } = available;
  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Text className="font-medium text-ink-muted">{availableTitle(available, month)}</Text>
          <Amount
            cents={Math.abs(available.available)}
            className={cx(
              'text-4xl font-semibold tracking-tight sm:text-5xl',
              available.available < 0 ? 'text-negative' : 'text-positive',
            )}
          />
          {perDay !== null && (
            <Text className="text-ink-body">{perDayMessage(perDay, available.daysLeft)}</Text>
          )}
        </div>
        {pace && pace.envelope > 0 && (
          <span
            className={cx(
              'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium',
              pace.ahead >= 0
                ? 'bg-positive-soft text-positive-ink-deep'
                : 'bg-warning-soft text-warning-ink-deep',
            )}
          >
            {pace.ahead >= 0 ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <TriangleAlert className="h-4 w-4" aria-hidden />
            )}
            {paceMessage(pace.ahead)}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <div
          className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-surface-sunken"
          role="img"
          aria-label={`Répartition des revenus prévus`}
        >
          {steps.map((step) => (
            <span
              key={step.label}
              className={step.color}
              style={{ width: share(step.cents, available.plannedIncome) }}
            />
          ))}
          {available.available > 0 && <span className="flex-1 bg-positive" />}
        </div>
        <div className="flex max-w-xl flex-col">
          <Row label="Revenus prévus" strong>
            <Amount cents={available.plannedIncome} />
          </Row>
          {steps.map((step) => (
            <Row key={step.label} label={step.label} color={step.color}>
              <Amount cents={-step.cents} />
            </Row>
          ))}
          <Row label="Disponible" color="bg-positive" strong>
            <Amount cents={available.available} colored />
          </Row>
        </div>
        <Text variant="small">
          Mêmes montants que le{' '}
          <Link to="/budget" className="font-medium text-accent-ink hover:underline">
            Budget
          </Link>
          . Les dépenses des budgets annuels sont couvertes par ce qui est mis de côté.
        </Text>
      </div>
    </Card>
  );
};

export default AvailableCard;
