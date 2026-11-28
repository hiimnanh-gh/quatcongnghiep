import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { ChartLegend } from '@/components/charts/ChartLegend';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Multi-series bar comparison chart.
 */
export function BarComparisonChart({
  title,
  description,
  data = [],
  xKey = 'label',
  series = [],
  yUnit = '',
  loading = false,
  height = 280,
  actions,
  className,
}) {
  const unitMap = Object.fromEntries(series.map((s) => [s.key, s.unit || yUnit]));

  return (
    <ChartContainer
      title={title}
      description={description}
      actions={actions}
      loading={loading}
      isEmpty={!loading && (!data || data.length === 0)}
      height={height}
      className={className}
      footer={series.length > 0 ? <ChartLegend items={series} /> : null}
    >
      <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--border-default)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          stroke="var(--text-muted)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="var(--text-muted)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(val) => (yUnit ? `${formatNumber(val)} ${yUnit}` : formatNumber(val))}
        />
        <Tooltip content={<ChartTooltip unitMap={unitMap} />} />
        {series.map((item, idx) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.label}
            fill={item.color || `var(--chart-${(idx % 6) + 1})`}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ChartContainer>
  );
}
