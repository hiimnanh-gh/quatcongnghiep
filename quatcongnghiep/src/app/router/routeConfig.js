import { matchPath } from 'react-router-dom';

export const ROUTE_PATHS = Object.freeze({
  ROOT: '/',
  DASHBOARD: '/dashboard',
  BARNS: '/barns',
  BARN_DETAIL: '/barns/:barnId',
  FANS: '/fans',
  FAN_DETAIL: '/fans/:fanId',
  ENVIRONMENT: '/environment',
  AUTOMATION: '/automation',
  ENERGY: '/energy',
  ALERTS: '/alerts',
  ALERT_DETAIL: '/alerts/:alertId',
  HISTORY: '/history',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  FORBIDDEN: '/403',
  NOT_FOUND: '/404',
  DEV_DESIGN_SYSTEM: '/dev/design-system',
  DEV_COMPONENTS: '/dev/components',
});

export const ROUTE_META_LIST = Object.freeze([
  {
    pattern: ROUTE_PATHS.DASHBOARD,
    title: 'Tổng quan',
    breadcrumbs: [{ label: 'VẬN HÀNH' }, { label: 'Tổng quan', path: ROUTE_PATHS.DASHBOARD }],
  },
  {
    pattern: ROUTE_PATHS.BARNS,
    title: 'Chuồng nuôi',
    breadcrumbs: [{ label: 'VẬN HÀNH' }, { label: 'Chuồng nuôi', path: ROUTE_PATHS.BARNS }],
  },
  {
    pattern: ROUTE_PATHS.BARN_DETAIL,
    title: 'Chi tiết chuồng',
    breadcrumbs: [{ label: 'Chuồng nuôi', path: ROUTE_PATHS.BARNS }, { label: 'Chi tiết chuồng' }],
  },
  {
    pattern: ROUTE_PATHS.FANS,
    title: 'Điều khiển quạt',
    breadcrumbs: [{ label: 'VẬN HÀNH' }, { label: 'Điều khiển quạt', path: ROUTE_PATHS.FANS }],
  },
  {
    pattern: ROUTE_PATHS.FAN_DETAIL,
    title: 'Chi tiết thiết bị',
    breadcrumbs: [
      { label: 'Điều khiển quạt', path: ROUTE_PATHS.FANS },
      { label: 'Chi tiết thiết bị' },
    ],
  },
  {
    pattern: ROUTE_PATHS.ENVIRONMENT,
    title: 'Giám sát môi trường',
    breadcrumbs: [
      { label: 'VẬN HÀNH' },
      { label: 'Giám sát môi trường', path: ROUTE_PATHS.ENVIRONMENT },
    ],
  },
  {
    pattern: ROUTE_PATHS.AUTOMATION,
    title: 'Tự động hóa',
    breadcrumbs: [{ label: 'VẬN HÀNH' }, { label: 'Tự động hóa', path: ROUTE_PATHS.AUTOMATION }],
  },
  {
    pattern: ROUTE_PATHS.ENERGY,
    title: 'Điện năng',
    breadcrumbs: [{ label: 'GIÁM SÁT' }, { label: 'Điện năng', path: ROUTE_PATHS.ENERGY }],
  },
  {
    pattern: ROUTE_PATHS.ALERTS,
    title: 'Cảnh báo và sự cố',
    breadcrumbs: [{ label: 'GIÁM SÁT' }, { label: 'Cảnh báo và sự cố', path: ROUTE_PATHS.ALERTS }],
  },
  {
    pattern: ROUTE_PATHS.ALERT_DETAIL,
    title: 'Chi tiết cảnh báo',
    breadcrumbs: [
      { label: 'Cảnh báo và sự cố', path: ROUTE_PATHS.ALERTS },
      { label: 'Chi tiết cảnh báo' },
    ],
  },
  {
    pattern: ROUTE_PATHS.HISTORY,
    title: 'Lịch sử vận hành',
    breadcrumbs: [{ label: 'GIÁM SÁT' }, { label: 'Lịch sử vận hành', path: ROUTE_PATHS.HISTORY }],
  },
  {
    pattern: ROUTE_PATHS.SETTINGS,
    title: 'Cài đặt hệ thống',
    breadcrumbs: [{ label: 'QUẢN TRỊ' }, { label: 'Cài đặt hệ thống', path: ROUTE_PATHS.SETTINGS }],
  },
  {
    pattern: ROUTE_PATHS.PROFILE,
    title: 'Thông tin tài khoản',
    breadcrumbs: [
      { label: 'QUẢN TRỊ' },
      { label: 'Thông tin tài khoản', path: ROUTE_PATHS.PROFILE },
    ],
  },
  {
    pattern: ROUTE_PATHS.LOGIN,
    title: 'Đăng nhập',
    breadcrumbs: [{ label: 'Đăng nhập' }],
  },
  {
    pattern: ROUTE_PATHS.FORGOT_PASSWORD,
    title: 'Quên mật khẩu',
    breadcrumbs: [{ label: 'Quên mật khẩu' }],
  },
  {
    pattern: ROUTE_PATHS.FORBIDDEN,
    title: 'Không có quyền truy cập',
    breadcrumbs: [{ label: '403' }],
  },
  {
    pattern: ROUTE_PATHS.NOT_FOUND,
    title: 'Không tìm thấy trang',
    breadcrumbs: [{ label: '404' }],
  },
  {
    pattern: ROUTE_PATHS.DEV_DESIGN_SYSTEM,
    title: 'Hệ thống thiết kế',
    breadcrumbs: [{ label: 'Phát triển' }, { label: 'Hệ thống thiết kế' }],
  },
  {
    pattern: ROUTE_PATHS.DEV_COMPONENTS,
    title: 'Thư viện thành phần UI',
    breadcrumbs: [{ label: 'Phát triển' }, { label: 'Thư viện thành phần UI' }],
  },
]);

/**
 * Resolve metadata for the current pathname using React Router matchPath.
 * @param {string} pathname
 */
export function getRouteMeta(pathname) {
  const matched = ROUTE_META_LIST.find((entry) =>
    matchPath({ path: entry.pattern, end: true }, pathname)
  );
  if (matched) {
    return matched;
  }
  return {
    pattern: pathname,
    title: 'Không tìm thấy trang',
    breadcrumbs: [{ label: 'AgriVent' }, { label: 'Không tìm thấy trang' }],
  };
}
