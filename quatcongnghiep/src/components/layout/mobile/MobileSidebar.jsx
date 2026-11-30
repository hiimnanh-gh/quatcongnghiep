import { Brand } from '@/components/common/branding/Brand';
import { SidebarFooter } from '@/components/layout/sidebar/SidebarFooter';
import { SidebarNavigation } from '@/components/layout/sidebar/SidebarNavigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useUiStore } from '@/stores/uiStore';

/**
 * Slide-out mobile navigation drawer reusing Sheet and centralized navigation config.
 */
export function MobileSidebar({ gatewayStatus = 'disconnected', gatewaySummary }) {
  const mobileMenuOpen = useUiStore((state) => state.mobileMenuOpen);
  const setMobileMenuOpen = useUiStore((state) => state.setMobileMenuOpen);
  const closeMobileMenu = useUiStore((state) => state.closeMobileMenu);

  return (
    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      <SheetContent
        side="left"
        className="bg-bg-sidebar flex w-[280px] flex-col p-0 sm:max-w-[280px]"
      >
        <SheetHeader className="border-border-default flex h-[var(--header-height)] justify-center border-b px-4">
          <SheetTitle className="sr-only">Menu điều hướng AgriVent</SheetTitle>
          <Brand size="default" />
        </SheetHeader>

        <SidebarNavigation onItemSelect={closeMobileMenu} />

        <SidebarFooter gatewayStatus={gatewayStatus} gatewaySummary={gatewaySummary} />
      </SheetContent>
    </Sheet>
  );
}
