import { z } from 'zod';
import { GROWTH_STAGE_VALUES, LIVESTOCK_TYPE_VALUES } from '@/constants/livestockType';

/**
 * Create a Vietnamese-localized Zod validation schema for barn metadata forms.
 * Excludes operation mode switching so metadata edits stay decoupled from control mode.
 * @param {Array<object>} [existingBarns]
 * @param {string} [editingBarnId]
 */
export function createBarnFormSchema(existingBarns = [], editingBarnId = '') {
  return z.object({
    name: z
      .string({ required_error: 'Vui lòng nhập tên chuồng nuôi.' })
      .trim()
      .min(2, 'Tên chuồng nuôi phải có ít nhất 2 ký tự.')
      .max(80, 'Tên chuồng nuôi không vượt quá 80 ký tự.'),
    code: z
      .string({ required_error: 'Vui lòng nhập mã chuồng.' })
      .trim()
      .min(2, 'Mã chuồng phải có ít nhất 2 ký tự.')
      .max(24, 'Mã chuồng không vượt quá 24 ký tự.')
      .regex(
        /^[A-Za-z0-9-_]+$/,
        'Mã chuồng chỉ được chứa chữ cái, số, dấu gạch ngang (-) hoặc gạch dưới (_).'
      )
      .refine(
        (value) => {
          const normalized = value.trim().toLowerCase();
          return !existingBarns.some(
            (barn) => barn.id !== editingBarnId && barn.code.trim().toLowerCase() === normalized
          );
        },
        { message: 'Mã chuồng đã tồn tại, vui lòng nhập mã khác.' }
      ),
    livestockType: z.enum(LIVESTOCK_TYPE_VALUES, {
      error: 'Vui lòng chọn loại vật nuôi.',
    }),
    animalCount: z.coerce
      .number({ error: 'Số lượng vật nuôi phải là một số hợp lệ.' })
      .int('Số lượng vật nuôi phải là số nguyên.')
      .min(0, 'Số lượng vật nuôi không được âm.'),
    growthStage: z.enum(GROWTH_STAGE_VALUES, {
      error: 'Vui lòng chọn giai đoạn nuôi.',
    }),
    area: z.coerce
      .number({ error: 'Diện tích chuồng phải là một số hợp lệ.' })
      .positive('Diện tích chuồng phải lớn hơn 0 m².')
      .max(100000, 'Diện tích chuồng vượt quá giới hạn cho phép.'),
    gatewayId: z
      .string({ required_error: 'Vui lòng chọn bộ điều khiển trung tâm.' })
      .trim()
      .min(1, 'Vui lòng chọn bộ điều khiển trung tâm.'),
  });
}
