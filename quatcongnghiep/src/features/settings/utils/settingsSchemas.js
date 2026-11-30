import { z } from 'zod';
import { USER_ROLE_VALUES } from '@/constants/userRole';

export const generalSettingsSchema = z.object({
  farmName: z
    .string()
    .trim()
    .min(2, 'Tên trang trại phải có ít nhất 2 ký tự.')
    .max(120, 'Tên trang trại tối đa 120 ký tự.'),
  timezone: z.string().trim().min(1, 'Vui lòng chọn múi giờ.'),
  language: z.literal('vi'),
  dateFormat: z.enum(['dd/MM/yyyy', 'yyyy-MM-dd']),
  defaultDashboardRange: z.enum(['1h', '6h', '24h', '7d']),
});

export const farmSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Tên trang trại phải có ít nhất 2 ký tự.')
    .max(120, 'Tên trang trại tối đa 120 ký tự.'),
  address: z
    .string()
    .trim()
    .min(4, 'Địa chỉ trang trại phải có ít nhất 4 ký tự.')
    .max(240, 'Địa chỉ tối đa 240 ký tự.'),
  timezone: z.string().trim().min(1, 'Vui lòng chọn múi giờ.'),
  description: z.string().trim().max(400, 'Mô tả tối đa 400 ký tự.').optional().default(''),
});

export const userFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Họ và tên phải có ít nhất 2 ký tự.')
    .max(80, 'Họ và tên tối đa 80 ký tự.'),
  username: z
    .string()
    .trim()
    .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự.')
    .max(40, 'Tên đăng nhập tối đa 40 ký tự.')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Tên đăng nhập chỉ gồm chữ cái, số, dấu chấm, gạch dưới hoặc gạch ngang.'),
  email: z.string().trim().email('Email không đúng định dạng.'),
  role: z.enum(USER_ROLE_VALUES, {
    errorMap: () => ({ message: 'Vui lòng chọn vai trò hợp lệ.' }),
  }),
  farmIds: z.array(z.string().min(1)).min(1, 'Phải gán ít nhất 1 trang trại.'),
  isActive: z.boolean(),
});

export const deviceConfigurationSchema = z.object({
  name: z.string().trim().min(2, 'Tên thiết bị phải có ít nhất 2 ký tự.').max(100),
  code: z.string().trim().min(2, 'Mã thiết bị phải có ít nhất 2 ký tự.').max(40),
  barnId: z.string().trim().min(1, 'Vui lòng chọn chuồng trại.'),
  manufacturer: z.string().trim().min(1, 'Vui lòng nhập nhà sản xuất.').max(80),
  model: z.string().trim().min(1, 'Vui lòng nhập model thiết bị.').max(80),
  ratedPower: z.coerce
    .number({ invalid_type_error: 'Công suất định mức phải là số.' })
    .positive('Công suất định mức phải lớn hơn 0.'),
  ratedVoltage: z.coerce
    .number({ invalid_type_error: 'Điện áp định mức phải là số.' })
    .positive('Điện áp định mức phải lớn hơn 0.'),
  location: z.string().trim().max(120).optional().default(''),
  description: z.string().trim().max(300).optional().default(''),
});

export const gatewayMetadataSchema = z.object({
  name: z.string().trim().min(2, 'Tên gateway phải có ít nhất 2 ký tự.').max(120),
  barnId: z.string().trim().optional().default(''),
  description: z.string().trim().max(300).optional().default(''),
});

export const notificationSettingsSchema = z.object({
  criticalAlertsLocked: z.literal(true),
  equipmentNonCritical: z.boolean(),
  environmentalInfo: z.boolean(),
  commandResult: z.boolean(),
  automationActivity: z.boolean(),
  inAppEnabled: z.boolean(),
});

export const dataFreshnessSchema = z
  .object({
    telemetryRefreshSeconds: z.coerce
      .number({ invalid_type_error: 'Chu kỳ làm mới phải là số.' })
      .min(5, 'Tối thiểu 5 giây.')
      .max(120, 'Tối đa 120 giây.'),
    staleThresholdSeconds: z.coerce
      .number({ invalid_type_error: 'Ngưỡng dữ liệu cũ phải là số.' })
      .min(30, 'Tối thiểu 30 giây.')
      .max(600, 'Tối đa 600 giây.'),
    simulatedLatencyMs: z.coerce
      .number({ invalid_type_error: 'Độ trễ mô phỏng phải là số.' })
      .min(0, 'Tối thiểu 0 ms.')
      .max(2000, 'Tối đa 2000 ms.'),
  })
  .refine((data) => data.staleThresholdSeconds > data.telemetryRefreshSeconds, {
    path: ['staleThresholdSeconds'],
    message: 'Ngưỡng dữ liệu cũ phải lớn hơn chu kỳ làm mới telemetry.',
  });
