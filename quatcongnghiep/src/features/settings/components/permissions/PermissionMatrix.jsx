import { Check, Minus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { USER_ROLE_VALUES } from '@/constants/userRole';
import { getRoleLabel } from '@/features/auth/utils/permissionUtils';
import { PERMISSION_METADATA } from '@/features/settings/constants/settingsSections';

export function PermissionMatrix() {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-default)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[260px]">Quyền hạn hệ thống</TableHead>
            {USER_ROLE_VALUES.map((role) => (
              <TableHead key={role} className="text-center">
                {getRoleLabel(role)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {PERMISSION_METADATA.map((perm) => (
            <TableRow key={perm.key}>
              <TableCell>
                <div className="font-medium text-[var(--text-primary)]">{perm.label}</div>
                <div className="mt-0.5 text-xs text-[var(--text-muted)]">{perm.description}</div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {perm.key}
                </div>
              </TableCell>
              {USER_ROLE_VALUES.map((role) => {
                const granted = (ROLE_PERMISSIONS[role] || []).includes(perm.key);
                return (
                  <TableCell key={role} className="text-center">
                    {granted ? (
                      <span
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success)]"
                        aria-label={`${getRoleLabel(role)}: Có quyền ${perm.label}`}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </span>
                    ) : (
                      <span
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-muted)] text-[var(--text-muted)]"
                        aria-label={`${getRoleLabel(role)}: Không có quyền ${perm.label}`}
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
