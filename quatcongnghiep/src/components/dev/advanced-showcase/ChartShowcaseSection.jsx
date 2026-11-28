import { useState } from 'react';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { BarComparisonChart } from '@/components/charts/BarComparisonChart';
import { ChartTimeRangeSelector } from '@/components/charts/ChartTimeRangeSelector';
import { DonutChart } from '@/components/charts/DonutChart';
import { Sparkline } from '@/components/charts/Sparkline';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';

const TIME_DATA = [
  { time: '08:00', seriesA: 26.5, seriesB: 68 },
  { time: '09:00', seriesA: 27.8, seriesB: 65 },
  { time: '10:00', seriesA: null, seriesB: 62 },
  { time: '11:00', seriesA: 29.4, seriesB: 60 },
  { time: '12:00', seriesA: 30.1, seriesB: 58 },
];

const BAR_DATA = [
  { label: 'Nhóm 1', value: 42 },
  { label: 'Nhóm 2', value: 58 },
  { label: 'Nhóm 3', value: 31 },
];

const DONUT_DATA = [
  { name: 'Nhóm A', value: 55 },
  { name: 'Nhóm B', value: 30 },
  { name: 'Nhóm C', value: 15 },
];

export function ChartShowcaseSection() {
  const [range, setRange] = useState('24h');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChartTimeRangeSelector value={range} onChange={setRange} />
        <div className="w-36">
          <Sparkline data={TIME_DATA} dataKey="seriesB" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TimeSeriesChart
          title="Biểu đồ đường (Giữ khoảng trống khi thiếu dữ liệu)"
          data={TIME_DATA}
          xKey="time"
          series={[
            { key: 'seriesA', label: 'Chuỗi A (Có điểm null)', unit: '°C' },
            { key: 'seriesB', label: 'Chuỗi B', unit: '%' },
          ]}
          referenceLines={[{ y: 29, label: 'Ngưỡng mẫu' }]}
        />
        <AreaTrendChart
          title="Biểu đồ vùng xu hướng"
          data={TIME_DATA}
          xKey="time"
          series={[{ key: 'seriesB', label: 'Chuỗi B', unit: '%' }]}
        />
        <BarComparisonChart
          title="Biểu đồ cột so sánh"
          data={BAR_DATA}
          series={[{ key: 'value', label: 'Giá trị mẫu', unit: 'kWh' }]}
        />
        <DonutChart title="Biểu đồ tròn phân bổ" data={DONUT_DATA} unit="%" />
      </div>
    </div>
  );
}
