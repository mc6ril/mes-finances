import type { LucideIcon } from 'lucide-react';
import { cx } from '@/ui/design-system/cx';

export type IconTone = 'brand' | 'positive' | 'warning' | 'info' | 'plaisir' | 'insight' | 'neutral';

const TONES: Record<IconTone, string> = {
  brand: 'bg-accent-soft text-accent-ink',
  positive: 'bg-positive-soft text-positive-ink',
  warning: 'bg-warning-soft text-warning-ink',
  info: 'bg-info-soft text-info-ink',
  plaisir: 'bg-plaisir-soft text-plaisir-ink',
  insight: 'bg-insight-soft text-insight-ink',
  neutral: 'bg-surface-muted text-ink-subtle',
};

const SIZES = { sm: 'size-7', md: 'size-8' };

type IconBadgeProps = { icon: LucideIcon; tone?: IconTone; size?: 'sm' | 'md'; className?: string };

/** Icône sur fond teinté, en tête d'une statistique, d'un bloc ou d'une ligne d'action. */
const IconBadge = ({ icon: Icon, tone = 'brand', size = 'md', className }: IconBadgeProps) => (
  <span
    className={cx(
      'flex shrink-0 items-center justify-center rounded-lg',
      TONES[tone],
      SIZES[size],
      className,
    )}
  >
    <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} aria-hidden />
  </span>
);

export default IconBadge;
