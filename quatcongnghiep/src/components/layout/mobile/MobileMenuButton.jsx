import { Menu } from 'lucide-react';
import { IconButton } from '@/components/ui/icon-button';
import { useUiStore } from '@/stores/uiStore';

/**
 * Mobile drawer trigger button visible below desktop breakpoint.
 */
export function MobileMenuButton({ className }) {
  const openMobileMenu = useUiStore((state) => state.openMobileMenu);

  return (
    <IconButton
      ariaLabel="Mở menu điều hướng"
      title="Mở menu điều hướng"
      variant="ghost"
      onClick={openMobileMenu}
      className={className}
    >
      <Menu className="h-5 w-5" />
    </IconButton>
  );
}
