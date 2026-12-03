import { cx } from '@/ui/design-system/cx';

type DotProps = {
  /** Couleur calculée (compte, série de graphique, membre) ; sinon passer une classe bg-* dans className. */
  color?: string;
  size?: 'sm' | 'md';
  className?: string;
};

const SIZES = { sm: 'size-2', md: 'size-2.5' };

/** Pastille de couleur qui repère un compte, une série ou un membre. */
const Dot = ({ color, size = 'sm', className }: DotProps) => (
  <span
    className={cx('inline-block shrink-0 rounded-full', SIZES[size], className)}
    style={color ? { background: color } : undefined}
    aria-hidden
  />
);

export default Dot;
