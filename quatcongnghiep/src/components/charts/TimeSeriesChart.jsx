import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/charts/ChartContainer';
import { ChartLegend } from '@/components/charts/ChartLegend';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Multi-series time-series line chart preserving missing-data gaps.
 * @param {object} props
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {Array<object>} [props.data]
 * @param {string} [props.xKey]
 * @param {Array<{ key: string, label: string, color?: string, unit?: string }>} [props.series]
 * @param {Array<{ y: number, label?: string, color?: string }>} [props.referenceLines]
 * @param {(value: any) => string} [props.xFormatter]
 * @param {string} [props.yUnit]
 * @param {boolean} [props.loading]
 * @param {number} [props.height]
 * @param {import('react').ReactNode} [props.actions]
 * @param {string} [props.className]
 */
export function TimeSeriesChart({
  title,
  description,
  data = [],
  maxPoints = 120,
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

  const boundedData =
    Array.isArray(data) && maxPoints > 0 && data.length > maxPoints
      ? data.slice(data.length - maxPoints)
      : data;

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
      isEmpty={!loading && (!boundedData || boundedData.length === 0)}
      height={height}
      className={className}
      footer={
        series.length > 0 ? (
          <ChartLegend items={series} hiddenKeys={hiddenKeys} onToggle={toggleSeries} />
        ) : null
      }
    >
      <LineChart data={boundedData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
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
            label={
              ref.label
                ? { value: ref.label, fill: ref.color || 'var(--status-warning)', fontSize: 11 }
                : undefined
            }
          />
        ))}
        {series.map((item, idx) => {
          if (hiddenKeys.includes(item.key)) return null;
          const color = item.color || `var(--chart-${(idx % 6) + 1})`;
          return (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          );
        })}
      </LineChart>
    </ChartContainer>
  );
}
