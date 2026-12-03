import { ChevronDown } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import TextButton from '@/ui/components/atoms/TextButton';
import { cx } from '@/ui/design-system/cx';

type DisclosureProps = {
  children: ReactNode;
  /** Faux : le contenu est simplement affiché (ordinateur). */
  enabled?: boolean;
  className?: string;
};

/** Détail replié derrière « Voir le détail » ; montré tel quel quand le repli n'est pas activé. */
const Disclosure = ({ children, enabled = true, className }: DisclosureProps) => {
  const [open, setOpen] = useState(false);
  if (!enabled) {
    return <>{children}</>;
  }
  return (
    <div className={className}>
      <TextButton
        tone="muted"
        icon={ChevronDown}
        expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={cx('text-xs [&>svg]:transition-transform', open && '[&>svg]:rotate-180')}
      >
        {open ? 'Masquer le détail' : 'Voir le détail'}
      </TextButton>
      {open && <div className="mt-3 animate-in">{children}</div>}
    </div>
  );
};

export default Disclosure;
