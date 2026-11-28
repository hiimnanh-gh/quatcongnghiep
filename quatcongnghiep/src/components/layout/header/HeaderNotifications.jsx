import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IconButton } from '@/components/ui/icon-button';

/**
 * Header notification menu with empty state and link to alerts route.
 * @param {object} props
 * @param {Array<{ id: string, title: string }>} [props.notifications]
 */
export function HeaderNotifications({ notifications = [] }) {
  const count = notifications.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="relative inline-flex">
          <IconButton
            ariaLabel="Thông báo hệ thống"
            variant="ghost"
            className="h-9 w-9 min-h-0 min-w-0"
          >
            <Bell className="h-4.5 w-4.5" />
          </IconButton>
          {count > 0 && (
            <Badge
              variant="destructive"
              className="pointer-events-none absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1 py-0 text-[10px]"
            >
              {count}
            </Badge>
          )}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Thông báo & Cảnh báo</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {count === 0 ? (
          <div className="text-text-muted px-3 py-5 text-center text-xs">
            Chưa có thông báo mới.
          </div>
        ) : (
          notifications.map((item) => (
            <DropdownMenuItem key={item.id}>{item.title}</DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/alerts" className="text-brand-primary w-full justify-center font-medium">
            Xem tất cả cảnh báo
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
