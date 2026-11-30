import { PERMISSIONS } from '@/constants/permissions';

export const SETTINGS_SECTION_IDS = Object.freeze({
  GENERAL: 'general',
  FARM: 'farm',
  USERS: 'users',
  PERMISSIONS: 'permissions',
  DEVICES: 'devices',
  GATEWAYS: 'gateways',
  NOTIFICATIONS: 'notifications',
  APPEARANCE: 'appearance',
  SYSTEM: 'system',
});

export const SETTINGS_SECTIONS = Object.freeze([
  {
    id: SETTINGS_SECTION_IDS.GENERAL,
    label: 'Cài đặt chung',
    description: 'Tên trang trại, múi giờ, ngôn ngữ hiển thị và định dạng ngày giờ.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Hệ thống & Trang trại',
  },
  {
    id: SETTINGS_SECTION_IDS.FARM,
    label: 'Trang trại',
    description: 'Thông tin hồ sơ trang trại chăn nuôi và địa điểm vận hành.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Hệ thống & Trang trại',
  },
  {
    id: SETTINGS_SECTION_IDS.USERS,
    label: 'Người dùng',
    description: 'Quản lý tài khoản demo, gán vai trò và trạng thái hoạt động.',
    requiredPermission: PERMISSIONS.MANAGE_USERS,
    group: 'Truy cập & Bảo mật',
  },
  {
    id: SETTINGS_SECTION_IDS.PERMISSIONS,
    label: 'Vai trò & Quyền hạn',
    description: 'Ma trận phân quyền chỉ đọc cho Admin, Operator và Viewer.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Truy cập & Bảo mật',
  },
  {
    id: SETTINGS_SECTION_IDS.DEVICES,
    label: 'Cấu hình thiết bị',
    description: 'Chỉnh sửa thông tin nhận diện quạt công nghiệp và gán chuồng.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Thiết bị & Kết nối',
  },
  {
    id: SETTINGS_SECTION_IDS.GATEWAYS,
    label: 'Gateway & Bộ điều khiển',
    description: 'Giám sát gateway, nhịp tim kết nối và cập nhật thông tin hiển thị.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Thiết bị & Kết nối',
  },
  {
    id: SETTINGS_SECTION_IDS.NOTIFICATIONS,
    label: 'Thông báo',
    description: 'Tùy chọn nhận cảnh báo vận hành và thông báo trong ứng dụng.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Tùy chọn cá nhân',
  },
  {
    id: SETTINGS_SECTION_IDS.APPEARANCE,
    label: 'Giao diện',
    description: 'Chế độ sáng/tối, mật độ hiển thị và bố cục mặc định.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Tùy chọn cá nhân',
  },
  {
    id: SETTINGS_SECTION_IDS.SYSTEM,
    label: 'Hệ thống & Mô phỏng',
    description: 'Nguồn dữ liệu, tần suất làm mới telemetry và khôi phục dữ liệu mẫu.',
    requiredPermission: PERMISSIONS.MANAGE_DEVICES,
    group: 'Kỹ thuật & Mô phỏng',
  },
]);

export const TIMEZONE_OPTIONS = Object.freeze([
  { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (GMT+7)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (GMT+7)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (GMT+8)' },
]);

export const DATE_FORMAT_OPTIONS = Object.freeze([
  { value: 'dd/MM/yyyy', label: 'dd/MM/yyyy (29/11/2026)' },
  { value: 'yyyy-MM-dd', label: 'yyyy-MM-dd (2026-11-29)' },
]);

export const DASHBOARD_RANGE_OPTIONS = Object.freeze([
  { value: '1h', label: '1 giờ gần nhất' },
  { value: '6h', label: '6 giờ gần nhất' },
  { value: '24h', label: '24 giờ gần nhất' },
  { value: '7d', label: '7 ngày gần nhất' },
]);

export const PERMISSION_METADATA = Object.freeze([
  {
    key: PERMISSIONS.VIEW_TELEMETRY,
    label: 'Xem dữ liệu telemetry',
    description: 'Theo dõi nhiệt độ, độ ẩm, NH3, trạng thái quạt và biểu đồ lịch sử.',
  },
  {
    key: PERMISSIONS.CONTROL_FANS,
    label: 'Điều khiển quạt',
    description: 'Bật/tắt quạt, chỉnh tốc độ và chuyển chế độ Tự động / Thủ công.',
  },
  {
    key: PERMISSIONS.MANAGE_AUTOMATION,
    label: 'Quản lý tự động hóa',
    description: 'Tạo/sửa quy tắc thông gió, bậc thông gió và lịch vận hành.',
  },
  {
    key: PERMISSIONS.ACKNOWLEDGE_ALERTS,
    label: 'Xác nhận cảnh báo',
    description: 'Tiếp nhận và ghi chú xử lý các cảnh báo sự cố môi trường/thiết bị.',
  },
  {
    key: PERMISSIONS.MANAGE_DEVICES,
    label: 'Quản lý thiết bị & cấu hình',
    description: 'Chỉnh sửa thông tin trang trại, quạt, gateway và cài đặt hệ thống.',
  },
  {
    key: PERMISSIONS.MANAGE_USERS,
    label: 'Quản trị người dùng',
    description: 'Tạo, chỉnh sửa, gán vai trò và kích hoạt/vô hiệu hóa tài khoản.',
  },
  {
    key: PERMISSIONS.EXPORT_REPORTS,
    label: 'Xuất báo cáo',
    description: 'Xuất dữ liệu điện năng, lịch sử vận hành và nhật ký kiểm toán.',
  },
]);
