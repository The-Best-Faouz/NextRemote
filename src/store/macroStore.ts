/**
 * Macro system store.
 * Manages automation sequences (Macros).
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@services/storage';
import ConnectionManager from '@services/ConnectionManager';

export type MacroStepType = 'sendKey' | 'launchApp' | 'setVolume' | 'wait';

export interface MacroStep {
  type: MacroStepType;
  value: string | number;
}

export interface Macro {
  id: string;
  name: string;
  icon: string;
  steps: MacroStep[];
}

interface MacroState {
  macros: Macro[];
  isExecuting: boolean;
  executingId: string | null;
  
  addMacro: (macro: Macro) => void;
  removeMacro: (id: string) => void;
  executeMacro: (id: string) => Promise<void>;
}

const DEFAULT_MACROS: Macro[] = [
  {
    id: 'cinema',
    name: 'Mode Cinéma',
    icon: '🎬',
    steps: [
      { type: 'launchApp', value: 'com.netflix.ninja' },
      { type: 'wait', value: 2000 },
      { type: 'setVolume', value: 25 },
    ]
  },
  {
    id: 'night',
    name: 'Mode Nuit',
    icon: '🌙',
    steps: [
      { type: 'setVolume', value: 10 },
      { type: 'sendKey', value: 'VOLUME_MUTE' }, // Example
    ]
  }
];

export const useMacroStore = create<MacroState>()(
  persist(
    (set, get) => ({
      macros: DEFAULT_MACROS,
      isExecuting: false,
      executingId: null,

      addMacro: (macro) => set((state) => ({ macros: [...state.macros, macro] })),
      
      removeMacro: (id) => set((state) => ({ macros: state.macros.filter(m => m.id !== id) })),

      executeMacro: async (id) => {
        const macro = get().macros.find(m => m.id === id);
        if (!macro || get().isExecuting) return;

        set({ isExecuting: true, executingId: id });
        
        try {
          const driver = ConnectionManager.getDriver();
          if (!driver) throw new Error('No active driver');

          for (const step of macro.steps) {
            switch (step.type) {
              case 'sendKey':
                await driver.sendKey(step.value as string);
                break;
              case 'launchApp':
                await driver.launchApp(step.value as string);
                break;
              case 'setVolume':
                await driver.setVolume(step.value as number);
                break;
              case 'wait':
                await new Promise(r => setTimeout(r, step.value as number));
                break;
            }
            // Delay between steps
            await new Promise(r => setTimeout(r, 500));
          }
        } catch (e) {
          console.error(`Macro ${id} failed:`, e);
        } finally {
          set({ isExecuting: false, executingId: null });
        }
      },
    }),
    {
      name: 'macro-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
