import { LayoutDashboard } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function DashboardPage() {
  return (
    <FeaturePlaceholder
      icon={<LayoutDashboard className="h-5 w-5" />}
      title="Tổng quan"
      description="Theo dõi tình trạng vận hành tổng thể của hệ thống thông gió chuồng trại."
    />
  );
}

export default DashboardPage;
