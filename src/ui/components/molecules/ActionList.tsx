import type { LucideIcon } from 'lucide-react';
import { cx } from '@/ui/design-system/cx';

export type ActionItem = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  /** Action destructrice : en rouge. */
  danger?: boolean;
};

/**
 * Actions sur toute la largeur, libellé écrit et icône à droite. Remplace une rangée d'icônes sur
 * téléphone : une cible large et nommée évite de toucher la mauvaise action.
 */
const ActionList = ({ items }: { items: ActionItem[] }) => (
  <ul className="divide-y divide-line-soft">
    {items.map((item) => (
      <li key={item.label}>
        <button
          type="button"
          onClick={item.onClick}
          className={cx(
            'flex w-full items-center justify-between gap-3 py-3 text-left text-sm transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-bright/40',
            item.danger ? 'text-negative' : 'text-ink-body hover:text-ink-max',
          )}
        >
          {item.label}
          <item.icon className="size-4 shrink-0" aria-hidden />
        </button>
      </li>
    ))}
  </ul>
);

export default ActionList;
