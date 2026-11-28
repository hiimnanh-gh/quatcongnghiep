import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { envConfig } from '@/config/envConfig';
import { getRoleLabel } from '@/features/auth/utils/permissionUtils';
import { DEMO_DEFAULT_PASSWORD } from '@/mocks/services/authMockService';

const DEMO_ACCOUNTS = [
  { id: 'admin', role: 'admin', email: 'admin.demo@agrivent.local' },
  { id: 'operator', role: 'operator', email: 'operator.demo@agrivent.local' },
  { id: 'viewer', role: 'viewer', email: 'viewer.demo@agrivent.local' },
];

/**
 * Development-only quick demo account selector (hidden in real API mode).
 */
export function DemoAccountSelector({ onSelectAccount, disabled }) {
  if (!envConfig.VITE_USE_MOCK_DATA) {
    return null;
  }

  return (
    <div className="border-border-default bg-bg-muted space-y-2.5 rounded-[var(--radius-md)] border p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-text-secondary text-xs font-semibold">
          Tài khoản thử nghiệm (Mock)
        </span>
        <Badge variant="warning" className="text-[10px]">
          Chế độ mô phỏng
        </Badge>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {DEMO_ACCOUNTS.map((acc) => (
          <Button
            key={acc.id}
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() =>
              onSelectAccount?.({ identifier: acc.email, password: DEMO_DEFAULT_PASSWORD })
            }
            className="h-8 text-xs"
          >
            {getRoleLabel(acc.role)}
          </Button>
        ))}
      </div>
    </div>
  );
}
