import { useMemo } from 'react';
import { Pencil, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import { DataTable } from '@/components/data-display/table/DataTable';
import { DataTableColumnHeader } from '@/components/data-display/table/DataTableColumnHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { USER_ROLE } from '@/constants/userRole';
import { getRoleLabel } from '@/features/auth/utils/permissionUtils';

const ROLE_BADGE_VARIANT = Object.freeze({
  [USER_ROLE.ADMIN]: 'default',
  [USER_ROLE.OPERATOR]: 'info',
  [USER_ROLE.VIEWER]: 'outline',
});

export function UserTable({
  users = [],
  loading = false,
  error = null,
  onRetry,
  currentUserId,
  activeAdminCount = 0,
  onEditUser,
  onToggleStatus,
  toolbarContent,
}) {
  const columns = useMemo(
    () => [
      {
        accessorKey: 'fullName',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Người dùng" />,
        cell: ({ row }) => {
          const user = row.original;
          const isSelf = user.id === currentUserId;
          return (
            <div className="min-w-[180px]">
              <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                <span>{user.fullName}</span>
                {isSelf ? (
                  <Badge variant="secondary" className="text-[11px]">
                    Bạn
                  </Badge>
                ) : null}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-mono">{user.id}</span>
                <span>•</span>
                <span>{user.email}</span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'role',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Vai trò" />,
        cell: ({ row }) => {
          const role = row.original.role;
          return (
            <Badge variant={ROLE_BADGE_VARIANT[role] || 'outline'}>{getRoleLabel(role)}</Badge>
          );
        },
      },
      {
        accessorKey: 'farmIds',
        header: 'Trang trại',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {(row.original.farmIds || []).map((farmId) => (
              <Badge key={farmId} variant="outline" className="font-mono text-xs">
                {farmId}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: 'isActive',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Trạng thái" />,
        cell: ({ row }) =>
          row.original.isActive ? (
            <Badge variant="success">Đang hoạt động</Badge>
          ) : (
            <Badge variant="outline">Vô hiệu hóa</Badge>
          ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Thao tác</span>,
        cell: ({ row }) => {
          const user = row.original;
          const isSelf = user.id === currentUserId;
          const isLastActiveAdmin =
            user.role === USER_ROLE.ADMIN && user.isActive && activeAdminCount <= 1;
          const blockDeactivate = user.isActive && (isSelf || isLastActiveAdmin);

          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEditUser(user)}
                aria-label={`Chỉnh sửa ${user.fullName}`}
              >
                <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Sửa
              </Button>
              <Button
                type="button"
                variant={user.isActive ? 'outline' : 'secondary'}
                size="sm"
                disabled={blockDeactivate}
                title={
                  blockDeactivate
                    ? isSelf
                      ? 'Không thể tự vô hiệu hóa tài khoản đang đăng nhập'
                      : 'Không thể vô hiệu hóa Quản trị viên cuối cùng'
                    : undefined
                }
                onClick={() => onToggleStatus(user)}
                aria-label={
                  user.isActive
                    ? `Vô hiệu hóa ${user.fullName}`
                    : `Kích hoạt ${user.fullName}`
                }
              >
                {blockDeactivate ? (
                  <ShieldAlert className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                ) : user.isActive ? (
                  <UserX className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <UserCheck className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                )}
                {user.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
              </Button>
            </div>
          );
        },
      },
    ],
    [currentUserId, activeAdminCount, onEditUser, onToggleStatus]
  );

  return (
    <DataTable
      columns={columns}
      data={users}
      loading={loading}
      error={error}
      onRetry={onRetry}
      searchable
      searchPlaceholder="Tìm theo tên, email hoặc mã tài khoản..."
      enablePagination
      initialPageSize={5}
      pageSizeOptions={[5, 10, 20]}
      toolbarContent={toolbarContent}
    />
  );
}
