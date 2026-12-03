import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import IconBadge, { type IconTone } from '@/ui/components/atoms/IconBadge';
import InfoTip from '@/ui/components/atoms/InfoTip';
import Text from '@/ui/components/atoms/Text';
import { SURFACE } from '@/ui/design-system/controls';
import { cx } from '@/ui/design-system/cx';

type StatCardProps = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  info?: string;
  icon: LucideIcon;
  tone?: IconTone;
  className?: string;
};

const StatCard = ({ label, value, hint, info, icon, tone = 'brand', className }: StatCardProps) => (
  <div className={cx(SURFACE, 'relative flex flex-col gap-2 p-4', className)}>
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <Text variant="small" className="font-medium">
          {label}
        </Text>
        {info && <InfoTip text={info} label={label} />}
      </div>
      <IconBadge icon={icon} tone={tone} size="sm" />
    </div>
    <div className="text-xl font-semibold tracking-tight text-ink-strong sm:text-figure">{value}</div>
    {hint && (
      <Text variant="small" as="div">
        {hint}
      </Text>
    )}
  </div>
);

export default StatCard;
