import { User } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { ProfileInformation } from '@/features/auth/components/ProfileInformation';
import { ProfileSecurity } from '@/features/auth/components/ProfileSecurity';
import { useSession } from '@/features/auth/hooks/useSession';

export function ProfilePage() {
  const { user, permissions, sessionStartedAt } = useSession();

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<User className="h-5 w-5" />}
        title="Thông tin tài khoản"
        description="Xem thông tin hồ sơ người dùng, quyền hạn và tùy chọn giao diện."
      />
      <ProfileInformation user={user} sessionStartedAt={sessionStartedAt} />
      <ProfileSecurity permissions={permissions} />
    </div>
  );
}

export default ProfilePage;
