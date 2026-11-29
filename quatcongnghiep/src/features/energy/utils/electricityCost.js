import { z } from 'zod';
import { toValidNumber } from '@/utils/formatNumber';

export const DEFAULT_DEMO_TARIFF = Object.freeze({
  mode: 'flat',
  flatRateVnd: 2200,
  peakRateVnd: 3100,
  normalRateVnd: 2200,
  offPeakRateVnd: 1450,
  isDemoRate: true,
});

export const COST_ESTIMATION_DISCLAIMER = 'Chi phí ước tính, không phải hóa đơn điện thực tế.';

export const tariffFormSchema = z.object({
  mode: z.enum(['flat', 'tou']).default('flat'),
  flatRateVnd: z.coerce
    .number({ invalid_type_error: 'Đơn giá điện phải là số hợp lệ.' })
    .positive('Đơn giá điện phải lớn hơn 0 VND/kWh.')
    .max(50000, 'Đơn giá điện vượt quá giới hạn hợp lý.'),
  peakRateVnd: z.coerce.number().positive('Giá giờ cao điểm phải > 0.').optional(),
  normalRateVnd: z.coerce.number().positive('Giá giờ bình thường phải > 0.').optional(),
  offPeakRateVnd: z.coerce.number().positive('Giá giờ thấp điểm phải > 0.').optional(),
});

/**
 * Calculate estimated electricity cost in VND from energy (kWh) and validated tariff.
 * Returns null when energyKwh is unavailable (never returns 0 for missing energy).
 */
export function calculateElectricityCost(energyKwh, tariff = DEFAULT_DEMO_TARIFF) {
  const kwh = toValidNumber(energyKwh);
  if (kwh === null || kwh < 0) {
    return {
      costVnd: null,
      effectiveRateVnd: null,
      isEstimated: true,
      disclaimer: COST_ESTIMATION_DISCLAIMER,
    };
  }

  let effectiveRate = toValidNumber(tariff?.flatRateVnd) ?? DEFAULT_DEMO_TARIFF.flatRateVnd;

  if (tariff?.mode === 'tou') {
    const peak = toValidNumber(tariff.peakRateVnd) ?? DEFAULT_DEMO_TARIFF.peakRateVnd;
    const normal = toValidNumber(tariff.normalRateVnd) ?? DEFAULT_DEMO_TARIFF.normalRateVnd;
    const offPeak = toValidNumber(tariff.offPeakRateVnd) ?? DEFAULT_DEMO_TARIFF.offPeakRateVnd;
    // Weighted demonstration blend (6h peak, 12h normal, 6h off-peak)
    effectiveRate = Number(((peak * 6 + normal * 12 + offPeak * 6) / 24).toFixed(0));
  }

  return {
    costVnd: Math.round(kwh * effectiveRate),
    effectiveRateVnd: effectiveRate,
    isEstimated: true,
    disclaimer: COST_ESTIMATION_DISCLAIMER,
  };
}
