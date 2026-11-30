import { useMemo } from 'react';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';

/**
 * Visual overview of configured ventilation stages (speed % and active fan count).
 */
export function VentilationStageChart({ stageItems = [] }) {
  const data = useMemo(
    () =>
      stageItems.map(({ stage }) => ({
        label: `${stage.barnId} · Cấp ${stage.stageNumber}`,
        targetSpeed: stage.targetSpeed,
        fanCount: stage.activeFanIds.length,
      })),
    [stageItems]
  );

  return (
    <BarComparisonChart
      title="Biểu đồ cấp độ thông gió mô phỏng"
      description="So sánh tốc độ yêu cầu (%) và số quạt kích hoạt theo từng cấp độ"
      data={data}
      xKey="label"
      series={[
        { key: 'targetSpeed', label: 'Tốc độ yêu cầu (%)', color: 'var(--chart-1)', unit: '%' },
        { key: 'fanCount', label: 'Số quạt tham gia', color: 'var(--chart-2)', unit: 'quạt' },
      ]}
      height={240}
    />
  );
}
