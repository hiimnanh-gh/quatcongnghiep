import { DescriptionList } from '@/components/data-display/DescriptionList';
import { InfoRow } from '@/components/data-display/InfoRow';

export function TechnicalInformationShowcase() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="border-border-default divide-border-default divide-y rounded-lg border px-4">
        <InfoRow label="Mã định danh mẫu" value="DEMO-NODE-01" technical copyable />
        <InfoRow label="Tốc độ định mức mẫu" value="1,450" unit="RPM" technical />
        <InfoRow label="Trạng thái thiếu dữ liệu" value={null} />
      </div>

      <div className="border-border-default rounded-lg border px-4">
        <DescriptionList
          items={[
            { label: 'Phiên bản mẫu', value: 'v1.0.0-demo', technical: true },
            { label: 'Giao thức mẫu', value: 'MQTT / TLS' },
            { label: 'Công suất mẫu', value: '1,5', unit: 'kW', technical: true },
          ]}
        />
      </div>
    </div>
  );
}
