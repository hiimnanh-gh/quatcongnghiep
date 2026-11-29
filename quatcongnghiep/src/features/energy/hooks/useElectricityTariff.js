import { useState } from 'react';
import {
  DEFAULT_DEMO_TARIFF,
  tariffFormSchema,
} from '@/features/energy/utils/electricityCost';

const STORAGE_KEY = 'agrivent-demo-tariff';

function loadTariff() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DEMO_TARIFF;
    const parsed = tariffFormSchema.safeParse(JSON.parse(raw));
    if (parsed.success) {
      return { ...DEFAULT_DEMO_TARIFF, ...parsed.data, isDemoRate: true };
    }
    return DEFAULT_DEMO_TARIFF;
  } catch {
    return DEFAULT_DEMO_TARIFF;
  }
}

/**
 * Manage validated demonstration electricity tariff configuration.
 */
export function useElectricityTariff() {
  const [tariff, setTariff] = useState(loadTariff);

  const updateTariff = (nextValues) => {
    const parsed = tariffFormSchema.safeParse(nextValues);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || 'Đơn giá điện không hợp lệ.',
      };
    }
    const merged = { ...DEFAULT_DEMO_TARIFF, ...parsed.data, isDemoRate: true };
    setTariff(merged);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage errors
    }
    return { success: true, tariff: merged };
  };

  const resetTariff = () => {
    setTariff(DEFAULT_DEMO_TARIFF);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return { tariff, updateTariff, resetTariff };
}
