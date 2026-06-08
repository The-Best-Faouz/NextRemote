/**
 * Application state store.
 * Manages onboarding, permissions, theme, and haptics.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@services/storage';

interface AppState {
  isFirstLaunch: boolean;
  hasPermissions: boolean;
  theme: 'dark' | 'light';
  hapticsEnabled: boolean;
  autoDiscoveryEnabled: boolean;
  setFirstLaunch: (value: boolean) => void;
  setPermissions: (value: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setHaptics: (enabled: boolean) => void;
  setAutoDiscovery: (enabled: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isFirstLaunch: true,
      hasPermissions: false,
      theme: 'dark',
      hapticsEnabled: true,
      autoDiscoveryEnabled: true,

      setFirstLaunch: (value) => set({ isFirstLaunch: value }),
      setPermissions: (value) => set({ hasPermissions: value }),
      setTheme: (theme) => set({ theme }),
      setHaptics: (enabled) => set({ hapticsEnabled: enabled }),
      setAutoDiscovery: (enabled) => set({ autoDiscoveryEnabled: enabled }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
