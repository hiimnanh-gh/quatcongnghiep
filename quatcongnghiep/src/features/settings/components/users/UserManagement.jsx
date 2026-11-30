import { useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { PermissionDenied } from '@/components/feedback/PermissionDenied';
import { FilterSelect } from '@/components/filters/FilterSelect';
import { Button } from '@/components/ui/button';
import { PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE, USER_ROLE_VALUES } from '@/constants/userRole';
import { getRoleLabel, hasPermission } from '@/features/auth/utils/permissionUtils';
import { CreateUserDialog } from '@/features/settings/components/users/CreateUserDialog';
import { EditUserDialog } from '@/features/settings/components/users/EditUserDialog';
import { UserStatusDialog } from '@/features/settings/components/users/UserStatusDialog';
import { UserTable } from '@/features/settings/components/users/UserTable';
import { useUserMutations } from '@/features/settings/hooks/useUserMutations';
import { useUsers } from '@/features/settings/hooks/useUsers';
import { useAuthStore } from '@/stores/authStore';

export function UserManagement() {
  const currentUser = useAuthStore((state) => state.user);
  const permissions = useAuthStore((state) => state.permissions);
  const canManageUsers = hasPermission(permissions, PERMISSIONS.MANAGE_USERS);

  const { data: users = [], isLoading, error, refetch } = useUsers({ enabled: canManageUsers });
  const { createUser, updateUser, toggleUserStatus } = useUserMutations();

  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [statusTargetUser, setStatusTargetUser] = useState(null);

  const activeAdminCount = useMemo(
    () => users.filter((u) => u.role === USER_ROLE.ADMIN && u.isActive).length,
    [users]
  );

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (roleFilter !== 'all' && user.role !== roleFilter) return false;
      if (statusFilter === 'active' && !user.isActive) return false;
      if (statusFilter === 'inactive' && user.isActive) return false;
      return true;
    });
  }, [users, roleFilter, statusFilter]);

  if (!canManageUsers) {
    return (
      <PermissionDenied
        title="Không có quyền quản lý người dùng"
        description="Chỉ Quản trị viên có quyền MANAGE_USERS mới được xem và điều chỉnh danh sách tài khoản."
      />
    );
  }

  const roleOptions = [
    { value: 'all', label: 'Tất cả vai trò' },
    ...USER_ROLE_VALUES.map((role) => ({ value: role, label: getRoleLabel(role) })),
  ];

  const statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'active', label: 'Đang hoạt động' },
    { value: 'inactive', label: 'Đã vô hiệu hóa' },
  ];

  return (
    <CardContainer
      title="Quản lý người dùng"
      description="Tạo, chỉnh sửa thông tin tài khoản demo, gán vai trò và kiểm soát trạng thái kích hoạt."
      actions={
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Thêm người dùng
        </Button>
      }
    >
      <UserTable
        users={filteredUsers}
        loading={isLoading}
        error={error}
        onRetry={refetch}
        currentUserId={currentUser?.id}
        activeAdminCount={activeAdminCount}
        onEditUser={(user) => setEditingUser(user)}
        onToggleStatus={(user) => setStatusTargetUser(user)}
        toolbarContent={
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect
              label="Vai trò"
              value={roleFilter}
              onValueChange={setRoleFilter}
              options={roleOptions}
              className="w-[170px]"
            />
            <FilterSelect
              label="Trạng thái"
              value={statusFilter}
              onValueChange={setStatusFilter}
              options={statusOptions}
              className="w-[170px]"
            />
          </div>
        }
      />

      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        isSubmitting={createUser.isPending}
        onCreate={(payload, opts) => createUser.mutate(payload, opts)}
      />

      <EditUserDialog
        user={editingUser}
        open={Boolean(editingUser)}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
        isSelf={editingUser?.id === currentUser?.id}
        isLastActiveAdmin={
          editingUser?.role === USER_ROLE.ADMIN &&
          editingUser?.isActive &&
          activeAdminCount <= 1
        }
        isSubmitting={updateUser.isPending}
        onUpdate={(args, opts) => updateUser.mutate(args, opts)}
      />

      <UserStatusDialog
        user={statusTargetUser}
        open={Boolean(statusTargetUser)}
        onOpenChange={(open) => {
          if (!open) setStatusTargetUser(null);
        }}
        isLoading={toggleUserStatus.isPending}
        onConfirm={(args, opts) => toggleUserStatus.mutate(args, opts)}
      />
    </CardContainer>
  );
}
