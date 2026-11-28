import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { DescriptionList } from '@/components/data-display/DescriptionList';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getRoleLabel, getUserInitials } from '@/features/auth/utils/permissionUtils';
import { formatDateTime } from '@/utils/formatDateTime';

export function ProfileInformation({ user, sessionStartedAt }) {
  if (!user) return null;

  const username = user.email.split('@')[0];

  return (
    <CardContainer
      title="Thông tin tài khoản"
      description="Hồ sơ người dùng hiện đang đăng nhập (chỉ đọc)."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="lg">
            <AvatarFallback>{getUserInitials(user.fullName)}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-section-title text-text-primary">{user.fullName}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-text-secondary text-sm">{getRoleLabel(user.role)}</span>
              <StatusBadge
                status={user.isActive ? 'running' : 'stopped'}
                customLabel={user.isActive ? 'Đang hoạt động' : 'Tạm khóa'}
                size="sm"
              />
            </div>
          </div>
        </div>

        <DescriptionList
          columns={2}
          items={[
            { label: 'Mã người dùng', value: user.id, technical: true },
            { label: 'Tên đăng nhập', value: username, technical: true },
            { label: 'Email', value: user.email },
            { label: 'Vai trò', value: getRoleLabel(user.role) },
            {
              label: 'Trang trại được phân quyền',
              value: user.farmIds?.join(', ') || '—',
              technical: true,
            },
            {
              label: 'Bắt đầu phiên',
              value: sessionStartedAt
                ? formatDateTime(sessionStartedAt, { includeSeconds: true })
                : '—',
            },
          ]}
        />
      </div>
    </CardContainer>
  );
}
