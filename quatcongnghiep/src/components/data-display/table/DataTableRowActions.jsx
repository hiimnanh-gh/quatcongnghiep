import { MoreHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { IconButton } from '@/components/ui/icon-button';

/**
 * Generic row action menu for DataTable.
 * @param {object} props
 * @param {object} props.row - TanStack row instance.
 * @param {Array<{ label: string, onClick: (original: any) => void, variant?: 'default'|'destructive', disabled?: boolean, separatorBefore?: boolean }>} [props.actions]
 * @param {import('react').ReactNode} [props.children]
 */
export function DataTableRowActions({ row, actions = [], children }) {
  if (!children && actions.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton ariaLabel="Thao tác dòng" className="h-8 w-8 min-h-0 min-w-0">
          <MoreHorizontal className="h-4 w-4" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {children ||
          actions.map((action, idx) => (
            <div key={`${action.label}-${idx}`}>
              {action.separatorBefore && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={action.variant}
                disabled={action.disabled}
                onClick={() => action.onClick?.(row.original)}
              >
                {action.label}
              </DropdownMenuItem>
            </div>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
