import { ChevronDown } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { cx } from '@/ui/design-system/cx';

type ExpandableItemProps = {
  /** Toujours visible : la réponse. Rien d'interactif dedans, toute la ligne est le bouton. */
  summary: ReactNode;
  /** Visible une fois ouverte : champs et chiffres secondaires. */
  children: ReactNode;
};

/** Élément de liste qui s'ouvre sur place au toucher (liste mobile qui remplace un tableau). */
const ExpandableItem = ({ summary, children }: ExpandableItemProps) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="py-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-start gap-2 text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-bright/40"
      >
        <div className="min-w-0 flex-1">{summary}</div>
        <ChevronDown
          className={cx('mt-0.5 size-4 shrink-0 text-ink-faint transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      {open && (
        <div id={id} className="mt-3 rounded-xl bg-surface-sunken px-3 py-2.5 animate-in">
          {children}
        </div>
      )}
    </li>
  );
};

export default ExpandableItem;
