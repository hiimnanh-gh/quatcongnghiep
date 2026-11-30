import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const safeStorage = {
  getItem: (name) => {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(name)
        : null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(name, value);
      }
    } catch {
      // Ignore storage errors.
    }
  },
  removeItem: (name) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(name);
      }
    } catch {
      // Ignore storage errors.
    }
  },
};

/**
 * Client-side store for active farm selection only (no server entities stored here).
 */
export const useFarmStore = create(
  persist(
    (set) => ({
      selectedFarmId: 'FARM-001',
      setSelectedFarmId: (farmId) => set({ selectedFarmId: farmId || '' }),
    }),
    {
      name: 'agrivent-farm',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ selectedFarmId: state.selectedFarmId }),
    }
  )
);
