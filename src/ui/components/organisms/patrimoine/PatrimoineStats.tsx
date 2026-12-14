import { CalendarRange, Landmark, TrendingUp } from 'lucide-react';
import type { PatrimoineSnapshot } from '@/core/patrimoine/patrimoine';
import type { Cents } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import StatCard from '@/ui/components/molecules/cards/StatCard';
import { patrimoineHint } from '@/ui/labels/patrimoine/stats';

type PatrimoineStatsProps = {
  snapshot: PatrimoineSnapshot;
  hasJointAccount: boolean;
  change: { patrimoine: Cents; verse: Cents };
};

/** Chiffres clés : patrimoine personnel, performance constatée et évolution sur la période. */
const PatrimoineStats = ({ snapshot, hasJointAccount, change }: PatrimoineStatsProps) => (
  <div className="grid grid-cols-1 gap-3 @xl:grid-cols-3">
    <StatCard
      label="Patrimoine personnel"
      icon={Landmark}
      value={<Amount cents={snapshot.personalTotal} rounded />}
      hint={patrimoineHint(hasJointAccount, snapshot.joint.shareMissing)}
    />
    <StatCard
      label="Gains et pertes"
      icon={TrendingUp}
      value={<Amount cents={snapshot.personalTotal - snapshot.contributions} signed colored rounded />}
      hint="Depuis l’ouverture : intérêts et plus-values, moins les frais"
      tone="positive"
    />
    <StatCard
      label="Évolution sur la période"
      icon={CalendarRange}
      value={<Amount cents={change.patrimoine} signed colored rounded />}
      hint={
        <>
          dont argent versé ou retiré <Amount cents={change.verse} signed rounded />
        </>
      }
      tone="warning"
    />
  </div>
);

export default PatrimoineStats;
