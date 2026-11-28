import { BellRing } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function AlertsPage() {
  return (
    <FeaturePlaceholder
      icon={<BellRing className="h-5 w-5" />}
      title="Cảnh báo và sự cố"
      description="Theo dõi các cảnh báo ngưỡng môi trường, lỗi thiết bị và xác nhận xử lý sự cố."
    />
  );
}

export default AlertsPage;
