import { monthLabel } from '@/core/shared/format';
import type { MonthKey } from '@/core/shared/model';
import Badge from '@/ui/components/atoms/Badge';

type BudgetOriginProps = { month: MonthKey; origin: MonthKey | null; isDefined: boolean };

// Phrase longue : on autorise le retour à la ligne, sinon le badge élargit la page sur mobile.
const ORIGIN_BADGE = 'whitespace-normal rounded-lg px-3 py-1.5 text-sm leading-snug';

/** D'où vient le budget du mois : aucun, repris d'un mois précédent ou ajusté ce mois-ci. */
const BudgetOrigin = ({ month, origin, isDefined }: BudgetOriginProps) => {
  if (!isDefined) {
    return (
      <Badge tone="info" className={ORIGIN_BADGE}>
        Aucun budget pour ce mois. Saisis tes montants : ils seront repris les mois suivants.
      </Badge>
    );
  }
  if (origin) {
    return (
      <Badge tone="brand" className={ORIGIN_BADGE}>
        Montants repris de {monthLabel(origin)}. Si tu en changes un, il change aussi pour les mois suivants.
      </Badge>
    );
  }
  return (
    <Badge className={ORIGIN_BADGE}>
      Montants modifiés en {monthLabel(month)}. Si tu en changes un, il change aussi pour les mois suivants
      qui avaient le même montant.
    </Badge>
  );
};

export default BudgetOrigin;
