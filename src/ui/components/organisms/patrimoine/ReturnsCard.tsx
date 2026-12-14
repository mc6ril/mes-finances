import type { ReturnFigures } from '@/core/patrimoine/returns';
import type { IsoDate } from '@/core/shared/model';
import { useIsMobile } from '@/hooks/useIsMobile';
import Amount from '@/ui/components/atoms/Amount';
import Dot from '@/ui/components/atoms/Dot';
import Text from '@/ui/components/atoms/Text';
import Card from '@/ui/components/molecules/cards/Card';
import DescriptionList from '@/ui/components/molecules/DescriptionList';
import ExpandableItem from '@/ui/components/molecules/ExpandableItem';
import { rateLabel, returnsSubtitle } from '@/ui/labels/patrimoine/returns';

type ReturnLine = ReturnFigures & { accountId: string; name: string; color: string };

type ReturnsCardProps = {
  from: IsoDate;
  to: IsoDate;
  lines: ReturnLine[];
  total: ReturnFigures;
};

const ReturnsList = ({ lines }: { lines: ReturnLine[] }) => (
  <ul className="divide-y divide-line px-4">
    {lines.map((line) => (
      <ExpandableItem
        key={line.accountId}
        summary={
          <div className="flex items-baseline justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <Dot color={line.color} size="md" />
              <Text as="span" className="font-medium">
                {line.name}
              </Text>
            </span>
            <Text as="span" variant="small" className="shrink-0">
              <Amount cents={line.gain} signed colored /> · {rateLabel(line.rate)}
            </Text>
          </div>
        }
      >
        <DescriptionList
          items={[
            { label: 'Intérêts', value: <Amount cents={line.interests} /> },
            { label: 'Plus/moins-value', value: <Amount cents={line.marketGain} signed colored /> },
            { label: 'Frais', value: <Amount cents={-line.fees} /> },
            { label: 'Frais par an', value: rateLabel(line.annualFeeRate) },
            { label: 'Versé net', value: <Amount cents={line.netDeposits} signed /> },
          ]}
        />
      </ExpandableItem>
    ))}
  </ul>
);

const ReturnsTable = ({ lines, total }: { lines: ReturnLine[]; total: ReturnFigures }) => (
  <div className="overflow-x-auto">
    <table className="table-base min-w-160">
      <thead>
        <tr>
          <th>Placement</th>
          <th className="text-right">Rapporté</th>
          <th className="text-right">Rendement</th>
          <th className="text-right">Intérêts</th>
          <th className="text-right">Plus/moins-value</th>
          <th className="text-right">Frais</th>
          <th className="text-right">Frais par an</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <tr key={line.accountId}>
            <td>
              <span className="flex items-center gap-2">
                <Dot color={line.color} size="md" />
                <Text as="span" className="font-medium">
                  {line.name}
                </Text>
              </span>
            </td>
            <td className="text-right">
              <Amount cents={line.gain} signed colored />
            </td>
            <td className="text-right">{rateLabel(line.rate)}</td>
            <td className="text-right">
              <Amount cents={line.interests} />
            </td>
            <td className="text-right">
              <Amount cents={line.marketGain} signed colored />
            </td>
            <td className="text-right">
              <Amount cents={-line.fees} />
            </td>
            <td className="text-right">{rateLabel(line.annualFeeRate)}</td>
          </tr>
        ))}
        <tr className="font-semibold">
          <td>Total</td>
          <td className="text-right">
            <Amount cents={total.gain} signed colored />
          </td>
          <td className="text-right">{rateLabel(total.rate)}</td>
          <td className="text-right">
            <Amount cents={total.interests} />
          </td>
          <td className="text-right">
            <Amount cents={total.marketGain} signed colored />
          </td>
          <td className="text-right">
            <Amount cents={-total.fees} />
          </td>
          <td className="text-right">{rateLabel(total.annualFeeRate)}</td>
        </tr>
      </tbody>
    </table>
  </div>
);

const ReturnsCard = ({ from, to, lines, total }: ReturnsCardProps) => {
  const isMobile = useIsMobile();
  return (
    <Card
      title="Rendement sur la période"
      subtitle={returnsSubtitle(from, to)}
      padded={false}
      action={
        <Text variant="small">
          Rapporté <Amount cents={total.gain} signed colored className="font-semibold" /> ·{' '}
          {rateLabel(total.rate)}
        </Text>
      }
    >
      {isMobile ? <ReturnsList lines={lines} /> : <ReturnsTable lines={lines} total={total} />}
    </Card>
  );
};

export default ReturnsCard;
