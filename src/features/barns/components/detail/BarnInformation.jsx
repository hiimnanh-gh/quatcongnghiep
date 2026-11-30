import { Router, Warehouse } from 'lucide-react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { DescriptionList } from '@/components/data-display/DescriptionList';
import { EmptyState } from '@/components/feedback/EmptyState';
import {
  getGrowthStageLabel,
  getLivestockLabel,
} from '@/features/dashboard/utils/dashboardFormatters';
import { formatDateTime } from '@/utils/formatDateTime';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Barn metadata and associated gateway information section.
 */
export function BarnInformation({ barn, gateway }) {
  const barnItems = [
    { label: 'Mã chuồng', value: barn?.code, technical: true },
    { label: 'Tên chuồng', value: barn?.name },
    { label: 'Loại vật nuôi', value: getLivestockLabel(barn?.livestockType) },
    { label: 'Giai đoạn nuôi', value: getGrowthStageLabel(barn?.growthStage) || '—' },
    {
      label: 'Số lượng vật nuôi',
      value:
        typeof barn?.animalCount === 'number'
          ? `${formatNumber(barn.animalCount, { precision: 0 })} con`
          : null,
    },
    {
      label: 'Diện tích',
      value:
        typeof barn?.area === 'number' ? `${formatNumber(barn.area, { precision: 0 })} m²` : null,
    },
    {
      label: 'Chế độ vận hành',
      value: <ModeBadge mode={barn?.operationMode || 'UNKNOWN'} size="sm" />,
    },
    { label: 'Cập nhật hồ sơ', value: formatDateTime(barn?.updatedAt), technical: true },
  ];

  const gatewayItems = gateway
    ? [
        { label: 'Mã gateway', value: gateway.id, technical: true },
        { label: 'Tên bộ điều khiển', value: gateway.name },
        { label: 'Giao thức', value: gateway.protocol, technical: true },
        { label: 'Phiên bản firmware', value: gateway.firmwareVersion, technical: true },
        {
          label: 'Trạng thái kết nối',
          value: <ConnectionIndicator status={gateway.connectionStatus} size="sm" />,
        },
        {
          label: 'Nhịp tim cuối',
          value: <LastUpdated timestamp={gateway.lastHeartbeat} showLabel={false} />,
        },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <CardContainer title="Hồ sơ chuồng nuôi" icon={<Warehouse className="h-4 w-4" />}>
        <DescriptionList items={barnItems} />
      </CardContainer>

      <CardContainer
        title="Bộ điều khiển trung tâm (Gateway)"
        description="Thông tin kết nối từ dịch vụ gateway"
        icon={<Router className="h-4 w-4" />}
      >
        {gateway ? (
          <DescriptionList items={gatewayItems} />
        ) : (
          <EmptyState
            title="Chưa gán gateway"
            description="Chuồng nuôi này chưa liên kết với bộ điều khiển trung tâm nào."
          />
        )}
      </CardContainer>
    </div>
  );
}
