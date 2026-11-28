import { create } from 'zustand';

/**
 * Client-side UI store for layout session preferences (theme is managed by ThemeProvider).
 */
export const useUiStore = create((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
    })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: Boolean(collapsed) }),
}));
