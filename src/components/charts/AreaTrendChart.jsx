import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { ChartLegend } from '@/components/charts/ChartLegend';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Multi-series area trend chart preserving missing-data gaps.
 */
export function AreaTrendChart({
  title,
  description,
  data = [],
  xKey = 'timestamp',
  series = [],
  referenceLines = [],
  xFormatter,
  yUnit = '',
  loading = false,
  height = 280,
  actions,
  className,
}) {
  const [hiddenKeys, setHiddenKeys] = useState([]);

  const toggleSeries = (key) => {
    setHiddenKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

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
      footer={
        series.length > 0 ? (
          <ChartLegend items={series} hiddenKeys={hiddenKeys} onToggle={toggleSeries} />
        ) : null
      }
    >
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="var(--border-default)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          tickFormatter={xFormatter}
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
        <Tooltip content={<ChartTooltip labelFormatter={xFormatter} unitMap={unitMap} />} />
        {referenceLines.map((ref, idx) => (
          <ReferenceLine
            key={`${ref.y}-${idx}`}
            y={ref.y}
            stroke={ref.color || 'var(--status-warning)'}
            strokeDasharray="4 4"
          />
        ))}
        {series.map((item, idx) => {
          if (hiddenKeys.includes(item.key)) return null;
          const color = item.color || `var(--chart-${(idx % 6) + 1})`;
          return (
            <Area
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={color}
              fill={color}
              fillOpacity={0.14}
              strokeWidth={2}
              connectNulls={false}
              isAnimationActive={false}
            />
          );
        })}
      </AreaChart>
    </ChartContainer>
  );
}
