import { LogOut, Settings, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PERMISSIONS } from '@/constants/permissions';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useSession } from '@/features/auth/hooks/useSession';
import { getRoleLabel, getUserInitials } from '@/features/auth/utils/permissionUtils';

/**
 * Header user menu connected to active session state and permission checks.
 */
export function HeaderUserMenu({ user: userOverride }) {
  const { user: sessionUser, role } = useSession();
  const { can } = usePermissions();
  const logoutMutation = useLogout();

  const activeUser = userOverride || sessionUser;
  const displayName = activeUser?.fullName || 'Khách';
  const roleLabel = activeUser?.role
    ? getRoleLabel(activeUser.role)
    : role
      ? getRoleLabel(role)
      : 'Chưa đăng nhập';
  const initials = activeUser?.initials || getUserInitials(displayName);
  const canAccessSettings = can(PERMISSIONS.MANAGE_DEVICES);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu tài khoản"
          className="transition-interactive border-border-default bg-bg-surface hover:bg-bg-hover inline-flex h-9 items-center gap-2 rounded-full border pr-2.5 pl-1 text-left"
        >
          <Avatar size="sm" className="h-7 w-7">
            <AvatarFallback className="text-[11px]">{initials}</AvatarFallback>
          </Avatar>
          <span className="text-text-primary hidden max-w-[130px] truncate text-xs font-medium xl:inline">
            {displayName}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="text-text-primary text-sm font-semibold">{displayName}</p>
          <p className="text-text-muted text-[11px] font-normal">{roleLabel}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={ROUTE_PATHS.PROFILE}>
            <User className="h-4 w-4" />
            <span>Thông tin tài khoản</span>
          </Link>
        </DropdownMenuItem>
        {canAccessSettings && (
          <DropdownMenuItem asChild>
            <Link to={ROUTE_PATHS.SETTINGS}>
              <Settings className="h-4 w-4" />
              <span>Cài đặt</span>
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
        >
          <LogOut className="h-4 w-4" />
          <span>Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
