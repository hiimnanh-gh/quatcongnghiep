import { User } from 'lucide-react';
import { FeaturePlaceholder } from '@/components/common/FeaturePlaceholder';

export function ProfilePage() {
  return (
    <FeaturePlaceholder
      icon={<User className="h-5 w-5" />}
      title="Thông tin tài khoản"
      description="Xem thông tin hồ sơ người dùng và quyền truy cập trong hệ thống."
    />
  );
}

export default ProfilePage;
