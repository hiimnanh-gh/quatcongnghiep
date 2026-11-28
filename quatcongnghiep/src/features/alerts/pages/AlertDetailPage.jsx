import { BellRing } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function AlertDetailPage() {
  const { alertId } = useParams();

  return (
    <FeaturePlaceholder
      icon={<BellRing className="h-5 w-5" />}
      title={`Chi tiết cảnh báo ${alertId || ''}`.trim()}
      description="Thông tin chi tiết sự cố, ngưỡng kích hoạt và lịch sử xử lý cảnh báo."
      entityLabel="Mã cảnh báo"
      entityId={alertId}
    />
  );
}

export default AlertDetailPage;
