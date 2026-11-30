import { Droplets, Fan, Thermometer, Zap } from 'lucide-react';
import { MetricCard } from '@/components/data-display/MetricCard';
import { MetricGrid } from '@/components/data-display/MetricGrid';
import { TrendIndicator } from '@/components/data-display/TrendIndicator';

export function MetricCardShowcase() {
  const sampleTime = '2026-11-29T04:40:00+07:00';

  return (
    <MetricGrid columns={4}>
      <MetricCard
        label="Chỉ số mẫu 1 (Bình thường)"
        value={29.5}
        unit="°C"
        precision={1}
        icon={<Thermometer className="h-4 w-4" />}
        trend={
          <TrendIndicator
            direction="up"
            value={1.2}
            unit="°C"
            sentiment="negative"
            comparisonLabel="so với giờ trước"
          />
        }
        timestamp={sampleTime}
      />
      <MetricCard
        label="Chỉ số mẫu 2 (Giá trị 0)"
        value={0}
        unit="RPM"
        icon={<Fan className="h-4 w-4" />}
        status="warning"
        description="Giá trị 0 hợp lệ"
      />
      <MetricCard label="Chỉ số mẫu 3 (Đang tải)" loading icon={<Droplets className="h-4 w-4" />} />
      <MetricCard
        label="Chỉ số mẫu 4 (Thiếu dữ liệu)"
        unavailable
        status="critical"
        icon={<Zap className="h-4 w-4" />}
        description="Chưa nhận được số đo"
      />
    </MetricGrid>
  );
}
