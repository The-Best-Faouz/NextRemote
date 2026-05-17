/**
 * Wrapper for MMKV storage to provide a clean interface for data persistence.
 */
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV();

export const StorageService = {
  set: (key: string, value: string | number | boolean | ArrayBuffer) => {
    try {
      storage.set(key, value);
    } catch (e) {
      console.error(`Error setting key ${key} in storage:`, e);
    }
  },

  get: (key: string) => {
    try {
      return storage.getString(key) ?? storage.getNumber(key) ?? storage.getBoolean(key) ?? storage.getBuffer(key);
    } catch (e) {
      console.error(`Error getting key ${key} from storage:`, e);
      return null;
    }
  },

  getString: (key: string) => storage.getString(key),
  getNumber: (key: string) => storage.getNumber(key),
  getBoolean: (key: string) => storage.getBoolean(key),

  delete: (key: string) => {
    try {
      storage.remove(key);
    } catch (e) {
      console.error(`Error deleting key ${key} from storage:`, e);
    }
  },

  clear: () => {
    try {
      storage.clearAll();
    } catch (e) {
      console.error('Error clearing storage:', e);
    }
  },
};

// Zustand MMKV Storage adapter
export const zustandStorage = {
  getItem: (name: string): string | null => {
    return storage.getString(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    storage.set(name, value);
  },
  removeItem: (name: string): void => {
    storage.remove(name);
  },
};
