import { Settings } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function SettingsPage() {
  return (
    <FeaturePlaceholder
      icon={<Settings className="h-5 w-5" />}
      title="Cài đặt hệ thống"
      description="Quản lý cấu hình hệ thống, giao diện hiển thị và thông số vận hành chung."
    />
  );
}

export default SettingsPage;
