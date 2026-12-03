import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { TEXT_LINK } from '@/ui/design-system/controls';
import { cx } from '@/ui/design-system/cx';

type TextButtonTone = 'accent' | 'muted';

const TONES: Record<TextButtonTone, string> = {
  accent: TEXT_LINK,
  muted:
    'text-ink-subtle-fixed underline-offset-2 hover:text-ink-emphasis-soft hover:underline focus:outline-hidden focus-visible:underline disabled:opacity-60',
};

type TextButtonProps = {
  children: ReactNode;
  onClick: () => void;
  tone?: TextButtonTone;
  icon?: LucideIcon;
  disabled?: boolean;
  /** Bouton qui ouvre ou replie un contenu : son état, pour les lecteurs d'écran. */
  expanded?: boolean;
  className?: string;
};

/** Action secondaire présentée comme un lien : effacer, masquer, ajouter une ligne… */
const TextButton = ({
  children,
  onClick,
  tone = 'accent',
  icon: Icon,
  disabled,
  expanded,
  className,
}: TextButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-expanded={expanded}
    className={cx('inline-flex items-center gap-1.5 text-left', TONES[tone], className)}
  >
    {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
    {children}
  </button>
);

export default TextButton;
