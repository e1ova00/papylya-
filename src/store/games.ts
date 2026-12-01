// История партий и рейтинг «Чемпион компании» — общие для всего устройства.
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { safeStorage } from '@/shared/lib/storage';

export interface GameRecord {
  id: string;
  game: 'alias' | 'crocodile' | 'hat' | 'emoji';
  at: number;
  topic?: string;
  /** Участники: команды или игроки */
  sides: Array<{ name: string; members: string[]; score: number; color?: string }>;
  winner: string | null;
  /** Индивидуальная статистика: сколько слов объяснил/угадал игрок, сколько пропусков */
  players?: Record<string, { explained: number; skipped: number; guessed?: number }>;
}

interface GamesState {
  records: GameRecord[];
  addRecord(r: GameRecord): void;
  clear(): void;
}

export const useGames = create<GamesState>()(
  persist(
    (set) => ({
      records: [],
      addRecord: (r) => set((s) => ({ records: [r, ...s.records].slice(0, 300) })),
      clear: () => set({ records: [] }),
    }),
    { name: 'papulya-games', version: 1, storage: createJSONStorage(() => safeStorage) },
  ),
);
