import { Warehouse } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function BarnsPage() {
  return (
    <FeaturePlaceholder
      icon={<Warehouse className="h-5 w-5" />}
      title="Chuồng nuôi"
      description="Quản lý danh sách chuồng nuôi, phân khu và cấu hình thiết bị theo từng khu vực."
    />
  );
}

export default BarnsPage;
