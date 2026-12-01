import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { safeStorage } from '@/shared/lib/storage';
import type { ContextMode } from '@/store/types';
import type { WheelOption } from '@/features/home/recommendations';

interface WheelState {
  custom: Partial<Record<ContextMode, WheelOption[]>>;
  setOptions(c: ContextMode, o: WheelOption[]): void;
  reset(c: ContextMode): void;
}

export const useWheelStore = create<WheelState>()(
  persist(
    (set) => ({
      custom: {},
      setOptions: (c, o) => set((s) => ({ custom: { ...s.custom, [c]: o } })),
      reset: (c) =>
        set((s) => {
          const custom = { ...s.custom };
          delete custom[c];
          return { custom };
        }),
    }),
    { name: 'papulya-wheel', version: 1, storage: createJSONStorage(() => safeStorage) },
  ),
);
