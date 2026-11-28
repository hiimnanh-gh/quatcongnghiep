import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { cn } from '@/utils/cnUtility';

/**
 * Compact inline sparkline chart preserving missing-data gaps.
 */
export function Sparkline({
  data = [],
  dataKey = 'value',
  color = 'var(--chart-1)',
  height = 40,
  className,
}) {
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <div className={cn('w-full', className)} style={{ height }} aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
