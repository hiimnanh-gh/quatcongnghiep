import { ShieldCheck } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE, USER_ROLE_VALUES } from '@/constants/userRole';
import { getRoleLabel } from '@/features/auth/utils/permissionUtils';
import { PermissionMatrix } from '@/features/settings/components/permissions/PermissionMatrix';

const ROLE_DESCRIPTIONS = Object.freeze({
  [USER_ROLE.ADMIN]:
    'Toàn quyền quản trị cấu hình trang trại, thiết bị, người dùng và khôi phục dữ liệu mô phỏng.',
  [USER_ROLE.OPERATOR]:
    'Giám sát telemetry, điều khiển quạt, quản lý tự động hóa, xác nhận cảnh báo và xuất báo cáo.',
  [USER_ROLE.VIEWER]:
    'Chỉ được xem dữ liệu telemetry, trạng thái thiết bị và báo cáo; không có quyền điều khiển.',
});

export function RoleManagement() {
  return (
    <div className="space-y-6">
      <CardContainer
        title="Vai trò & Ma trận phân quyền"
        description="Cấu hình quyền hạn chỉ đọc được định nghĩa tập trung cho từng vai trò trong hệ thống."
      >
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {USER_ROLE_VALUES.map((role) => {
            const count = (ROLE_PERMISSIONS[role] || []).length;
            return (
              <div
                key={role}
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                    <span>{getRoleLabel(role)}</span>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {count} quyền
                  </Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {ROLE_DESCRIPTIONS[role]}
                </p>
              </div>
            );
          })}
        </div>

        <PermissionMatrix />
      </CardContainer>
    </div>
  );
}
