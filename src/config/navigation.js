import {
  BellRing,
  Fan,
  History,
  LayoutDashboard,
  Settings,
  Sliders,
  Thermometer,
  Warehouse,
  Zap,
} from 'lucide-react';
import { PERMISSIONS } from '@/constants/permissions';

/**
 * Centralized navigation groups for desktop Sidebar, mobile drawer, and breadcrumbs.
 */
export const NAVIGATION_GROUPS = Object.freeze([
  {
    id: 'operations',
    label: 'VẬN HÀNH',
    items: [
      {
        id: 'dashboard',
        label: 'Tổng quan',
        path: '/dashboard',
        icon: LayoutDashboard,
        group: 'operations',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
      {
        id: 'barns',
        label: 'Chuồng nuôi',
        path: '/barns',
        icon: Warehouse,
        group: 'operations',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
      {
        id: 'fans',
        label: 'Điều khiển quạt',
        path: '/fans',
        icon: Fan,
        group: 'operations',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
      {
        id: 'environment',
        label: 'Giám sát môi trường',
        path: '/environment',
        icon: Thermometer,
        group: 'operations',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
      {
        id: 'automation',
        label: 'Tự động hóa',
        path: '/automation',
        icon: Sliders,
        group: 'operations',
        requiredPermission: PERMISSIONS.MANAGE_AUTOMATION,
      },
    ],
  },
  {
    id: 'monitoring',
    label: 'GIÁM SÁT',
    items: [
      {
        id: 'energy',
        label: 'Điện năng',
        path: '/energy',
        icon: Zap,
        group: 'monitoring',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
      {
        id: 'alerts',
        label: 'Cảnh báo và sự cố',
        path: '/alerts',
        icon: BellRing,
        group: 'monitoring',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
      {
        id: 'history',
        label: 'Lịch sử vận hành',
        path: '/history',
        icon: History,
        group: 'monitoring',
        requiredPermission: PERMISSIONS.VIEW_TELEMETRY,
      },
    ],
  },
  {
    id: 'administration',
    label: 'QUẢN TRỊ',
    items: [
      {
        id: 'settings',
        label: 'Cài đặt hệ thống',
        path: '/settings',
        icon: Settings,
        group: 'administration',
        requiredPermission: PERMISSIONS.MANAGE_DEVICES,
      },
    ],
  },
]);

export const ALL_NAVIGATION_ITEMS = Object.freeze(
  NAVIGATION_GROUPS.flatMap((group) => group.items)
);

/**
 * Resolve the navigation item matching a route pathname.
 * @param {string} pathname
 * @returns {object|null}
 */
export function findNavigationItemByPath(pathname) {
  if (!pathname || pathname === '/') {
    return ALL_NAVIGATION_ITEMS[0] || null;
  }
  return (
    ALL_NAVIGATION_ITEMS.find(
      (item) => pathname === item.path || pathname.startsWith(`${item.path}/`)
    ) || null
  );
}
