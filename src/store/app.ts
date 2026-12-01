import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { safeStorage } from '@/shared/lib/storage';
import { uid } from '@/shared/lib/random';
import { emptyProfileData, type ContextMode, type Profile, type ProfileData, type Settings } from './types';

interface AppState {
  giftOpened: boolean;
  onboardingDone: boolean;
  profiles: Profile[];
  currentProfileId: string | null;
  context: ContextMode;
  settings: Settings;
  data: Record<string, ProfileData>;

  setGiftOpened(): void;
  finishOnboarding(): void;
  setContext(c: ContextMode): void;
  addProfile(p: Omit<Profile, 'id' | 'createdAt'>): string;
  updateProfile(id: string, patch: Partial<Omit<Profile, 'id'>>): void;
  removeProfile(id: string): void;
  selectProfile(id: string): void;
  setSettings(patch: Partial<Settings>): void;
  updateData(fn: (d: ProfileData) => ProfileData): void;
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      giftOpened: false,
      onboardingDone: false,
      profiles: [],
      currentProfileId: null,
      context: 'family',
      settings: { theme: 'system', sound: true, vibration: true, voice: 'beaver', hideAdult: false },
      data: {},

      setGiftOpened: () => set({ giftOpened: true }),
      finishOnboarding: () => set({ onboardingDone: true }),
      setContext: (context) => set({ context }),
      addProfile: (p) => {
        const id = uid('p');
        set((s) => ({
          profiles: [...s.profiles, { ...p, id, createdAt: Date.now() }],
          data: { ...s.data, [id]: emptyProfileData() },
        }));
        return id;
      },
      updateProfile: (id, patch) => set((s) => ({ profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      removeProfile: (id) =>
        set((s) => {
          const profiles = s.profiles.filter((p) => p.id !== id);
          const data = { ...s.data };
          delete data[id];
          return { profiles, data, currentProfileId: s.currentProfileId === id ? (profiles[0]?.id ?? null) : s.currentProfileId };
        }),
      selectProfile: (id) => set({ currentProfileId: id }),
      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      updateData: (fn) => {
        const id = get().currentProfileId ?? 'guest';
        set((s) => ({ data: { ...s.data, [id]: fn({ ...emptyProfileData(), ...(s.data[id] ?? {}) }) } }));
      },
    }),
    { name: 'papulya-app', version: 1, storage: createJSONStorage(() => safeStorage) },
  ),
);

export function useProfile(): Profile | null {
  return useApp((s) => s.profiles.find((p) => p.id === s.currentProfileId) ?? null);
}

export function useProfileData(): ProfileData {
  return useApp((s) => {
    const d = s.data[s.currentProfileId ?? 'guest'];
    return d ?? EMPTY;
  });
}

const EMPTY = emptyProfileData();

/** Показывать ли 18+ контент сейчас: скрыт в «Семье» и при выключенной настройке. */
export function useAdultAllowed(): boolean {
  return useApp((s) => !s.settings.hideAdult && s.context !== 'family');
}

export function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
}
