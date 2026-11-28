import { LogOut, Settings, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/useToast';

/**
 * Header user menu displaying development placeholder account until auth is implemented.
 * @param {object} props
 * @param {{ name?: string, roleLabel?: string, initials?: string }} [props.user]
 */
export function HeaderUserMenu({ user }) {
  const toast = useToast();
  const displayName = user?.name || 'Tài khoản phát triển';
  const roleLabel = user?.roleLabel || 'Chế độ xem trước (Chưa đăng nhập)';
  const initials = user?.initials || 'DEV';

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
          <span className="text-text-primary hidden max-w-[120px] truncate text-xs font-medium xl:inline">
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
        <DropdownMenuItem
          onClick={() =>
            toast.info(
              'Thông tin tài khoản',
              'Tính năng xác thực sẽ được tích hợp ở giai đoạn sau.'
            )
          }
        >
          <User className="h-4 w-4" />
          <span>Thông tin tài khoản</span>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings className="h-4 w-4" />
            <span>Cài đặt</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() =>
            toast.info('Đăng xuất', 'Chế độ phát triển chưa kích hoạt phiên đăng nhập.')
          }
        >
          <LogOut className="h-4 w-4" />
          <span>Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
