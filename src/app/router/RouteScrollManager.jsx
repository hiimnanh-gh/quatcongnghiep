import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getRouteMeta } from '@/app/router/routeConfig';

/**
 * Synchronizes document title and scrolls to top on pathname navigation (preserving query/filter updates).
 */
export function RouteScrollManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = getRouteMeta(pathname);
    document.title = `${meta.title} | AgriVent IoT`;
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
