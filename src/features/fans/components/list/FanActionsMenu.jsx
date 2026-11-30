import { Eye, MoreVertical, Power, PowerOff } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IconButton } from '@/components/ui/icon-button';

/**
 * Contextual actions menu for a fan item (View details and authorized quick Start/Stop).
 */
export function FanActionsMenu({
  fan,
  canStart = false,
  canStop = false,
  onViewDetails,
  onQuickStart,
  onQuickStop,
}) {
  return (
    <div data-card-action="true" onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton ariaLabel={`Thao tác cho ${fan.name}`} className="h-8 w-8 min-h-0 min-w-0">
            <MoreVertical className="h-4 w-4" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onViewDetails?.(fan)}>
            <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Xem chi tiết</span>
          </DropdownMenuItem>
          {canStart && (
            <DropdownMenuItem onClick={() => onQuickStart?.(fan)}>
              <Power className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>Khởi động nhanh</span>
            </DropdownMenuItem>
          )}
          {canStop && (
            <DropdownMenuItem onClick={() => onQuickStop?.(fan)}>
              <PowerOff className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>Dừng nhanh</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
