import { Server } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { envConfig } from '@/config/envConfig';
import { getRoleLabel } from '@/features/auth/utils/permissionUtils';
import { useAuthStore } from '@/stores/authStore';

export function SystemInformation() {
  const user = useAuthStore((state) => state.user);

  return (
    <CardContainer
      title="Thông tin hệ thống"
      description="Phiên bản ứng dụng, môi trường chạy và phiên làm việc hiện tại."
      actions={
        <Badge variant="outline" className="font-mono">
          <Server className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
          v1.0.0-demo
        </Badge>
      }
    >
      <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
          <dt className="text-xs text-[var(--text-muted)]">Tên ứng dụng</dt>
          <dd className="mt-1 font-semibold text-[var(--text-primary)]">{envConfig.VITE_APP_NAME}</dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
          <dt className="text-xs text-[var(--text-muted)]">Môi trường</dt>
          <dd className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
            {envConfig.VITE_APP_ENV}
          </dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
          <dt className="text-xs text-[var(--text-muted)]">Phiên bản giao diện</dt>
          <dd className="mt-1 font-mono font-semibold text-[var(--text-primary)]">1.0.0 (React + Vite)</dd>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
          <dt className="text-xs text-[var(--text-muted)]">Tài khoản đang dùng</dt>
          <dd className="mt-1 font-medium text-[var(--text-primary)]">
            {user ? `${user.fullName} (${getRoleLabel(user.role)})` : 'Chưa đăng nhập'}
          </dd>
        </div>
      </dl>
    </CardContainer>
  );
}
