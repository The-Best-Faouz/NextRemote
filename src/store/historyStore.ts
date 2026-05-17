import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@services/storage';

export interface HistoryEntry {
  id: string;
  tvId: string;
  tvName: string;
  command: string;
  timestamp: number;
}

interface HistoryState {
  history: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      history: [],
      addEntry: (entry) => set((state) => ({
        history: [
          {
            ...entry,
            id: Math.random().toString(36).substring(7),
            timestamp: Date.now(),
          },
          ...state.history.slice(0, 99), // Keep last 100 entries
        ],
      })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'history-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
