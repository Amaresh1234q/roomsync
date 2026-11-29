import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  introComplete: boolean;
  toggleSidebar: () => void;
  toggleSidebarCollapse: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setIntroComplete: (complete: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  sidebarCollapsed: false,
  mobileMenuOpen: false,
  introComplete: sessionStorage.getItem('roomsync_intro_seen') === 'true',

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleSidebarCollapse: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setIntroComplete: (complete) => {
    if (complete) {
      sessionStorage.setItem('roomsync_intro_seen', 'true');
    }
    set({ introComplete: complete });
  },
}));
