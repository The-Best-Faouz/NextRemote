/**
 * Device state store.
 * Manages the list of discovered TVs and the active device.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@services/storage';
import { SmartTV } from '@types';

interface DeviceState {
  devices: SmartTV[];
  activeTvId: string | null;
  isScanning: boolean;
  error: string | null;
  
  addDevice: (device: SmartTV) => void;
  updateDevice: (id: string, updates: Partial<SmartTV>) => void;
  removeDevice: (id: string) => void;
  setActiveTv: (id: string | null) => void;
  setScanning: (isScanning: boolean) => void;
  setError: (error: string | null) => void;
  clearDevices: () => void;
}

export const useDeviceStore = create<DeviceState>()(
  persist(
    (set) => ({
      devices: [],
      activeTvId: null,
      isScanning: false,
      error: null,

      addDevice: (device) => set((state) => {
        const exists = state.devices.find(d => d.id === device.id);
        if (exists) {
          return {
            devices: state.devices.map(d => d.id === device.id ? { ...d, ...device } : d)
          };
        }
        return { devices: [...state.devices, device] };
      }),

      updateDevice: (id, updates) => set((state) => ({
        devices: state.devices.map(d => d.id === id ? { ...d, ...updates } : d)
      })),

      removeDevice: (id) => set((state) => ({
        devices: state.devices.filter(d => d.id !== id),
        activeTvId: state.activeTvId === id ? null : state.activeTvId
      })),

      setActiveTv: (id) => set({ activeTvId: id }),
      
      setScanning: (isScanning) => set({ isScanning }),
      
      setError: (error) => set({ error }),

      clearDevices: () => set({ devices: [], activeTvId: null }),
    }),
    {
      name: 'device-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
