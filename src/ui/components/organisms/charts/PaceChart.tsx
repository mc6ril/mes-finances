import { CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MonthPace } from '@/core/budget/available';
import { monthShortLabel } from '@/core/shared/format';
import type { MonthKey } from '@/core/shared/model';
import { useChartTheme } from '@/hooks/useTheme';
import Card from '@/ui/components/molecules/cards/Card';
import { axisProps, euroTick } from '@/ui/components/molecules/charts/axis';
import ChartTooltip from '@/ui/components/molecules/charts/ChartTooltip';
import Legend from '@/ui/components/molecules/charts/Legend';
import { paceSubtitle } from '@/ui/labels/dashboard/available';

type PaceChartProps = { pace: MonthPace; month: MonthKey };

/** Dépenses courantes cumulées du mois face au rythme régulier de leur enveloppe. */
const PaceChart = ({ pace, month }: PaceChartProps) => {
  const { series, ink } = useChartTheme();
  const dayLabel = (day: string | number) => `${day} ${monthShortLabel(month)}`;
  return (
    <Card
      title="Rythme des dépenses"
      subtitle={paceSubtitle(pace.spent, pace.expected)}
      className="min-w-0 flex-[999_1_32rem]"
    >
      <Legend
        items={[
          { label: 'Dépenses courantes (hors fixes)', color: series[1] ?? '' },
          { label: 'Rythme régulier', color: ink.axis, dashed: true },
        ]}
      />
      <div className="h-56">
        <ResponsiveContainer>
          <ComposedChart data={pace.points} margin={{ left: 4, right: 8, top: 4, bottom: 0 }}>
            <CartesianGrid stroke={ink.grid} vertical={false} />
            <XAxis dataKey="day" {...axisProps(ink)} tickFormatter={dayLabel} minTickGap={32} />
            <YAxis {...axisProps(ink)} tickFormatter={euroTick} width={64} />
            <Tooltip content={<ChartTooltip labelFormatter={dayLabel} />} />
            <Line
              type="linear"
              dataKey="pace"
              name="Rythme régulier"
              stroke={ink.axis}
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              activeDot={false}
            />
            <Line
              type="monotone"
              dataKey="spent"
              name="Dépensé"
              stroke={series[1]}
              strokeWidth={2.5}
              connectNulls={false}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default PaceChart;
