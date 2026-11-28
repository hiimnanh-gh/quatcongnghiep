import { History } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function HistoryPage() {
  return (
    <FeaturePlaceholder
      icon={<History className="h-5 w-5" />}
      title="Lịch sử vận hành"
      description="Tra cứu nhật ký điều khiển thiết bị, thay đổi cấu hình và dữ liệu lịch sử."
    />
  );
}

export default HistoryPage;
