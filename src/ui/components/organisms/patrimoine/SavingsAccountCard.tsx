import { ChevronRight } from 'lucide-react';
import type { AccountPosition } from '@/core/patrimoine/patrimoine';
import { formatDateFr } from '@/core/shared/format';
import type { Account } from '@/core/shared/model';
import Amount from '@/ui/components/atoms/Amount';
import Badge from '@/ui/components/atoms/Badge';
import Dot from '@/ui/components/atoms/Dot';
import Text from '@/ui/components/atoms/Text';
import { ACCOUNT_KIND_LABELS } from '@/ui/constants';
import { SURFACE } from '@/ui/design-system/controls';
import { cx } from '@/ui/design-system/cx';

type SavingsAccountCardProps = {
  account: Account;
  position: AccountPosition;
  color: string;
  onOpen: () => void;
};

/** Carte d'un compte d'épargne : valeur, versé net, intérêts, frais et plus/moins-value. */
const SavingsAccountCard = ({ account, position, color, onOpen }: SavingsAccountCardProps) => (
  <button
    type="button"
    onClick={onOpen}
    className={cx(
      SURFACE,
      'group flex flex-col gap-3 p-4 text-left transition hover:border-accent-line-soft',
    )}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2">
        <Dot color={color} size="md" />
        <Text variant="strong">{account.name}</Text>
      </div>
      <ChevronRight
        className="h-4 w-4 text-ink-ghost-fixed transition group-hover:translate-x-0.5 group-hover:text-accent-bright"
        aria-hidden
      />
    </div>
    <div className="text-xl font-semibold tracking-tight">
      <Amount cents={position.value} />
    </div>
    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
      <dt className="text-ink-muted">Versé net</dt>
      <dd className="text-right tabular-nums">
        <Amount cents={position.contributions} />
      </dd>
      <dt className="text-ink-muted">Intérêts</dt>
      <dd className="text-right">
        <Amount cents={position.interests} />
      </dd>
      <dt className="text-ink-muted">Frais</dt>
      <dd className="text-right">
        <Amount cents={-position.fees} />
      </dd>
      <dt className="text-ink-muted">Plus/moins-value</dt>
      <dd className="text-right">
        <Amount cents={position.marketGain} signed colored />
      </dd>
    </dl>
    <div className="flex flex-wrap gap-1.5">
      <Badge>{ACCOUNT_KIND_LABELS[account.kind]}</Badge>
      {position.valuationDate && (
        <Badge tone="info">Valorisé le {formatDateFr(position.valuationDate)}</Badge>
      )}
    </div>
  </button>
);

export default SavingsAccountCard;
