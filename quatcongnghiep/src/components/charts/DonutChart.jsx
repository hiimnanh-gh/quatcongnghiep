import { Cell, Pie, PieChart, Tooltip } from 'recharts';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { ChartLegend } from '@/components/charts/ChartLegend';
import { ChartTooltip } from '@/components/charts/ChartTooltip';

/**
 * Donut chart for proportional breakdowns.
 */
export function DonutChart({
  title,
  description,
  data = [],
  nameKey = 'name',
  valueKey = 'value',
  unit = '',
  loading = false,
  height = 260,
  actions,
  className,
}) {
  const legendItems = data.map((item, idx) => ({
    key: item[nameKey],
    label: item[nameKey],
    color: item.color || `var(--chart-${(idx % 6) + 1})`,
  }));

  return (
    <ChartContainer
      title={title}
      description={description}
      actions={actions}
      loading={loading}
      isEmpty={!loading && (!data || data.length === 0)}
      height={height}
      className={className}
      footer={legendItems.length > 0 ? <ChartLegend items={legendItems} /> : null}
    >
      <PieChart>
        <Tooltip content={<ChartTooltip unitMap={{ [valueKey]: unit }} />} />
        <Pie
          data={data}
          dataKey={valueKey}
          nameKey={nameKey}
          innerRadius="58%"
          outerRadius="84%"
          paddingAngle={2}
          isAnimationActive={false}
        >
          {data.map((entry, idx) => (
            <Cell
              key={`${entry[nameKey]}-${idx}`}
              fill={entry.color || `var(--chart-${(idx % 6) + 1})`}
            />
          ))}
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}
