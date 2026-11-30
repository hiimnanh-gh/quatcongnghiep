import { ThemeToggle } from '@/components/common/theme/ThemeToggle';
import { FarmSelector } from '@/components/layout/header/FarmSelector';
import { HeaderConnectionStatus } from '@/components/layout/header/HeaderConnectionStatus';
import { HeaderNotifications } from '@/components/layout/header/HeaderNotifications';
import { HeaderUserMenu } from '@/components/layout/header/HeaderUserMenu';

/**
 * Right-side action group of the global Header.
 */
export function HeaderActions({
  farms = [],
  selectedFarmId = '',
  onFarmChange,
  connectionStatus = 'disconnected',
  lastSeen,
  notifications = [],
  user,
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <FarmSelector farms={farms} value={selectedFarmId} onChange={onFarmChange} />
      <HeaderConnectionStatus status={connectionStatus} lastSeen={lastSeen} />
      <ThemeToggle />
      <HeaderNotifications notifications={notifications} />
      <HeaderUserMenu user={user} />
    </div>
  );
}
