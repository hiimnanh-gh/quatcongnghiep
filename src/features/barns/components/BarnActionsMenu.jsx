import { Eye, MoreVertical, Pencil } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IconButton } from '@/components/ui/icon-button';

/**
 * Barn contextual actions menu (View details and authorized Edit).
 */
export function BarnActionsMenu({ barn, canManageBarns = false, onViewDetails, onEdit }) {
  return (
    <div data-card-action="true" onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton ariaLabel={`Thao tác cho ${barn.name}`} className="h-8 w-8 min-h-0 min-w-0">
            <MoreVertical className="h-4 w-4" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onViewDetails?.(barn)}>
            <Eye className="mr-2 h-4 w-4" aria-hidden="true" />
            <span>Xem chi tiết</span>
          </DropdownMenuItem>
          {canManageBarns && (
            <DropdownMenuItem onClick={() => onEdit?.(barn)}>
              <Pencil className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>Chỉnh sửa thông tin</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
