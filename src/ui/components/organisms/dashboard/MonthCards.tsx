import { Target, Wallet } from 'lucide-react';
import type { MonthPhase } from '@/core/budget/overview';
import type { Cents, MonthKey } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import StatCard from '@/ui/components/molecules/cards/StatCard';
import { balanceLabel, budgetGapLabel } from '@/ui/labels/dashboard/month';

type BudgetGapCardProps = {
  phase: MonthPhase;
  monthlySpent: Cents;
  monthlyBudget: Cents;
  annualSpent: Cents;
};

/** Dépenses des catégories mensuelles face au budget mensuel ; rien sans budget. */
export const BudgetGapCard = ({ phase, monthlySpent, monthlyBudget, annualSpent }: BudgetGapCardProps) => {
  if (monthlyBudget <= 0) {
    return null;
  }
  const gap = monthlyBudget - monthlySpent;
  return (
    <StatCard
      label={budgetGapLabel(phase, gap)}
      icon={Target}
      value={<Amount cents={Math.abs(gap)} colored={gap < 0} />}
      hint={
        <>
          <Amount cents={monthlySpent} rounded /> dépensés sur <Amount cents={monthlyBudget} rounded /> prévus
          {annualSpent !== 0 && (
            <>
              {' '}
              · budgets annuels <Amount cents={annualSpent} rounded /> à part
            </>
          )}
        </>
      }
      accent="text-plaisir-ink bg-plaisir-soft"
    />
  );
};

type BalanceCardProps = {
  phase: MonthPhase;
  month: MonthKey;
  balance: Cents;
  projectedBalance: Cents;
  isCommon?: boolean;
};

/** Solde du compte principal : au dernier jour d'un mois terminé, avec la projection sinon. */
export const BalanceCard = ({
  phase,
  month,
  balance,
  projectedBalance,
  isCommon = false,
}: BalanceCardProps) => (
  <StatCard
    label={balanceLabel(phase, month, isCommon)}
    icon={Wallet}
    value={<Amount cents={balance} />}
    hint={
      phase === 'termine' ? (
        'Comme sur le relevé, débits différés compris'
      ) : (
        <>
          Fin de mois avec opérations prévues : <Amount cents={projectedBalance} />
        </>
      )
    }
  />
);
