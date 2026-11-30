import { Outlet } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';

/**
 * Primary application layout wrapping AppShell around route Outlet or children.
 */
export function MainLayout({ children, ...shellProps }) {
  return <AppShell {...shellProps}>{children || <Outlet />}</AppShell>;
}
