import { Cpu } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { DescriptionList } from '@/components/data-display/DescriptionList';
import { Badge } from '@/components/ui/badge';

/**
 * Technical metadata and hardware capabilities card for FanDetailPage.
 */
export function FanTechnicalInformation({ fan, barn }) {
  const cap = fan?.capabilities || {};

  const items = [
    { label: 'Mã thiết bị', value: fan?.code, technical: true },
    { label: 'Tên quạt', value: fan?.name },
    { label: 'Chuồng lắp đặt', value: barn ? `${barn.name} (${barn.code})` : fan?.barnId },
    { label: 'Nhà sản xuất', value: fan?.manufacturer },
    { label: 'Model', value: fan?.model, technical: true },
    { label: 'Công suất định mức', value: fan?.ratedPower, unit: 'kW', technical: true },
    { label: 'Điện áp định mức', value: fan?.ratedVoltage, unit: 'V', technical: true },
    {
      label: 'Dải tốc độ cho phép',
      value: cap.supportsSpeedControl
        ? `${cap.minimumAllowedSpeed}% – ${cap.maximumAllowedSpeed}%`
        : 'Chỉ Bật/Tắt (ON/OFF)',
      technical: true,
    },
  ];

  const capabilitiesList = [
    { label: 'Điều chỉnh tốc độ', enabled: cap.supportsSpeedControl },
    { label: 'Đo tốc độ quay (RPM)', enabled: cap.supportsRpmMeasurement },
    { label: 'Đo công suất (kW)', enabled: cap.supportsPowerMeasurement },
    { label: 'Đo nhiệt độ động cơ', enabled: cap.supportsMotorTemperature },
    { label: 'Đo giờ vận hành', enabled: cap.supportsRuntimeMeasurement },
  ];

  return (
    <CardContainer
      title="Thông số kỹ thuật & Khả năng phần cứng"
      icon={<Cpu className="h-4 w-4" />}
    >
      <div className="space-y-4">
        <DescriptionList items={items} columns={2} />

        <div className="space-y-2 pt-2">
          <p className="text-text-secondary text-xs font-medium">Khả năng phần cứng được hỗ trợ:</p>
          <div className="flex flex-wrap gap-2">
            {capabilitiesList.map((c) => (
              <Badge key={c.label} variant={c.enabled ? 'success' : 'neutral'} className="text-xs">
                {c.label}: {c.enabled ? 'Có' : 'Không'}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </CardContainer>
  );
}
