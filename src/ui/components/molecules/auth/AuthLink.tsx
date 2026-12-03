import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { TEXT_LINK } from '@/ui/design-system/controls';
import type { AuthLocationState } from '@/ui/routing/authPaths';

type AuthLinkProps = { to: string; children: ReactNode; email?: string };

export const AuthLink = ({ to, children, email }: AuthLinkProps) => (
  <Link to={to} state={email ? ({ email } satisfies AuthLocationState) : null} className={TEXT_LINK}>
    {children}
  </Link>
);
