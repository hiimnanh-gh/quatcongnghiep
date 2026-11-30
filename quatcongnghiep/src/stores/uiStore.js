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
      // Ignore storage errors in restricted environments.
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
 * Client-side UI layout store (persists desktop sidebar collapse preference only).
 */
export const useUiStore = create(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileMenuOpen: false,
      defaultViewMode: 'grid',
      density: 'comfortable',
      toggleSidebar: () =>
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: Boolean(collapsed) }),
      openMobileMenu: () => set({ mobileMenuOpen: true }),
      closeMobileMenu: () => set({ mobileMenuOpen: false }),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: Boolean(open) }),
      setDefaultViewMode: (mode) =>
        set({ defaultViewMode: mode === 'table' ? 'table' : 'grid' }),
      setDensity: (density) =>
        set({ density: density === 'compact' ? 'compact' : 'comfortable' }),
    }),
    {
      name: 'agrivent-ui',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        defaultViewMode: state.defaultViewMode,
        density: state.density,
      }),
    }
  )
);
