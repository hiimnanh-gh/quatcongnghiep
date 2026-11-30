import { useCallback, useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  Cpu,
  Database,
  Lock,
  Palette,
  Router,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { PermissionDenied } from '@/components/feedback/PermissionDenied';
import { hasPermission } from '@/features/auth/utils/permissionUtils';
import { DeviceConfiguration } from '@/features/settings/components/devices/DeviceConfiguration';
import { GatewayManagement } from '@/features/settings/components/devices/GatewayManagement';
import { FarmSettings } from '@/features/settings/components/general/FarmSettings';
import { GeneralSettings } from '@/features/settings/components/general/GeneralSettings';
import { RoleManagement } from '@/features/settings/components/permissions/RoleManagement';
import { AppearanceSettings } from '@/features/settings/components/preferences/AppearanceSettings';
import { NotificationSettings } from '@/features/settings/components/preferences/NotificationSettings';
import { DataFreshnessSettings } from '@/features/settings/components/system/DataFreshnessSettings';
import { DataSourceInformation } from '@/features/settings/components/system/DataSourceInformation';
import { SimulationSettings } from '@/features/settings/components/system/SimulationSettings';
import { SystemInformation } from '@/features/settings/components/system/SystemInformation';
import { UserManagement } from '@/features/settings/components/users/UserManagement';
import {
  SETTINGS_SECTION_IDS,
  SETTINGS_SECTIONS,
} from '@/features/settings/constants/settingsSections';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/utils/cnUtility';

const SECTION_ICONS = Object.freeze({
  [SETTINGS_SECTION_IDS.GENERAL]: Settings,
  [SETTINGS_SECTION_IDS.FARM]: Building2,
  [SETTINGS_SECTION_IDS.USERS]: Users,
  [SETTINGS_SECTION_IDS.PERMISSIONS]: ShieldCheck,
  [SETTINGS_SECTION_IDS.DEVICES]: Cpu,
  [SETTINGS_SECTION_IDS.GATEWAYS]: Router,
  [SETTINGS_SECTION_IDS.NOTIFICATIONS]: Bell,
  [SETTINGS_SECTION_IDS.APPEARANCE]: Palette,
  [SETTINGS_SECTION_IDS.SYSTEM]: Database,
});

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const permissions = useAuthStore((state) => state.permissions);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingSectionId, setPendingSectionId] = useState(null);

  const requestedSection = searchParams.get('section');
  const activeSection = useMemo(() => {
    return (
      SETTINGS_SECTIONS.find((item) => item.id === requestedSection) || SETTINGS_SECTIONS[0]
    );
  }, [requestedSection]);

  const groupedSections = useMemo(() => {
    const groups = new Map();
    SETTINGS_SECTIONS.forEach((section) => {
      if (!groups.has(section.group)) {
        groups.set(section.group, []);
      }
      groups.get(section.group).push(section);
    });
    return Array.from(groups.entries());
  }, []);

  const navigateToSection = useCallback(
    (nextId) => {
      setHasUnsavedChanges(false);
      setSearchParams({ section: nextId }, { replace: true });
    },
    [setSearchParams]
  );

  const handleSelectSection = (nextId) => {
    if (nextId === activeSection.id) return;
    if (hasUnsavedChanges) {
      setPendingSectionId(nextId);
      return;
    }
    navigateToSection(nextId);
  };

  const canAccessActiveSection = hasPermission(permissions, activeSection.requiredPermission);

  const renderSectionContent = () => {
    if (!canAccessActiveSection) {
      return (
        <PermissionDenied
          title="Không có quyền truy cập mục cấu hình này"
          description={`Tài khoản hiện tại không có quyền ${activeSection.requiredPermission} để xem hoặc chỉnh sửa mục "${activeSection.label}".`}
        />
      );
    }

    switch (activeSection.id) {
      case SETTINGS_SECTION_IDS.GENERAL:
        return <GeneralSettings onDirtyChange={setHasUnsavedChanges} />;
      case SETTINGS_SECTION_IDS.FARM:
        return <FarmSettings onDirtyChange={setHasUnsavedChanges} />;
      case SETTINGS_SECTION_IDS.USERS:
        return <UserManagement />;
      case SETTINGS_SECTION_IDS.PERMISSIONS:
        return <RoleManagement />;
      case SETTINGS_SECTION_IDS.DEVICES:
        return <DeviceConfiguration onDirtyChange={setHasUnsavedChanges} />;
      case SETTINGS_SECTION_IDS.GATEWAYS:
        return <GatewayManagement onDirtyChange={setHasUnsavedChanges} />;
      case SETTINGS_SECTION_IDS.NOTIFICATIONS:
        return <NotificationSettings onDirtyChange={setHasUnsavedChanges} />;
      case SETTINGS_SECTION_IDS.APPEARANCE:
        return <AppearanceSettings />;
      case SETTINGS_SECTION_IDS.SYSTEM:
        return (
          <div className="space-y-6">
            <SystemInformation />
            <DataSourceInformation />
            <DataFreshnessSettings onDirtyChange={setHasUnsavedChanges} />
            <SimulationSettings />
          </div>
        );
      default:
        return <GeneralSettings onDirtyChange={setHasUnsavedChanges} />;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cài đặt hệ thống"
        subtitle="Quản lý cấu hình trang trại, tài khoản người dùng, thiết bị quạt, gateway và môi trường mô phỏng."
      />

      {/* Mobile section selector */}
      <div className="lg:hidden">
        <label htmlFor="settings-mobile-nav" className="sr-only">
          Chọn mục cài đặt
        </label>
        <select
          id="settings-mobile-nav"
          value={activeSection.id}
          onChange={(event) => handleSelectSection(event.target.value)}
          className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)]"
        >
          {SETTINGS_SECTIONS.map((section) => (
            <option key={section.id} value={section.id}>
              {section.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop secondary navigation */}
        <aside className="hidden lg:col-span-3 lg:block" aria-label="Điều hướng cài đặt">
          <nav className="sticky top-20 space-y-5 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
            {groupedSections.map(([groupName, items]) => (
              <div key={groupName} className="space-y-1.5">
                <p className="px-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {groupName}
                </p>
                <div className="space-y-1">
                  {items.map((section) => {
                    const Icon = SECTION_ICONS[section.id] || Settings;
                    const isActive = section.id === activeSection.id;
                    const allowed = hasPermission(permissions, section.requiredPermission);

                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => handleSelectSection(section.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm transition-colors',
                          isActive
                            ? 'bg-[var(--brand-primary)] font-medium text-white'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{section.label}</span>
                        </span>
                        {!allowed ? (
                          <Lock className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <main className="lg:col-span-9">{renderSectionContent()}</main>
      </div>

      <ConfirmDialog
        open={Boolean(pendingSectionId)}
        onOpenChange={(open) => {
          if (!open) setPendingSectionId(null);
        }}
        title="Bạn có thay đổi chưa được lưu"
        description="Nếu chuyển sang mục cài đặt khác ngay bây giờ, các chỉnh sửa hiện tại sẽ bị hủy bỏ."
        confirmLabel="Chuyển mục & bỏ thay đổi"
        cancelLabel="Ở lại chỉnh sửa"
        variant="destructive"
        onConfirm={() => {
          if (pendingSectionId) {
            const nextId = pendingSectionId;
            setPendingSectionId(null);
            navigateToSection(nextId);
          }
        }}
      />
    </div>
  );
}

export default SettingsPage;
