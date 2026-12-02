export type ContextMode = 'family' | 'friends' | 'partner' | 'solo';
export type ThemeMode = 'system' | 'light' | 'dark';

export interface Profile {
  id: string;
  name: string;
  emoji: string;
  color: string;
  createdAt: number;
}

export interface SavedToast {
  id: string;
  text: string;
  createdAt: number;
}

export interface ProfileData {
  favMovies: string[];
  watched: string[];
  favJokes: string[];
  favToasts: SavedToast[];
  seenJokes: string[];
  history: Array<{ kind: 'movie' | 'joke' | 'game' | 'toast'; id: string; at: number }>;
  hiddenInstructions: string[];
  adultConfirmed: boolean;
}

export interface Settings {
  theme: ThemeMode;
  sound: boolean;
  vibration: boolean;
  voice: 'beaver' | 'squirrel' | 'grandpa';
  hideAdult: boolean;
}

export const CONTEXTS: Array<{ id: ContextMode; label: string; with: string; emoji: string }> = [
  { id: 'family', label: 'Семья', with: 'С семьёй', emoji: '🏡' },
  { id: 'friends', label: 'Друзья', with: 'С друзьями', emoji: '🍻' },
  { id: 'partner', label: 'Партнёр', with: 'С партнёром', emoji: '💞' },
  { id: 'solo', label: 'Один', with: 'Один', emoji: '🛋️' },
];

export const AVATARS = ['🎩', '🦁', '🐻', '🦊', '🐼', '🦉', '🐸', '🐙', '🦄', '🐝', '🐺', '🐶', '🐱', '🦫', '👑', '🎸', '⚽', '🎣', '🚀', '🌻', '🍉', '☕'];
export const PROFILE_COLORS = ['#FF8A3D', '#FFD36B', '#9B7BFF', '#FF6B8B', '#45D6C4', '#3D5AFE', '#3DDC97', '#F472B6'];

export function emptyProfileData(): ProfileData {
  return { favMovies: [], watched: [], favJokes: [], favToasts: [], seenJokes: [], history: [], hiddenInstructions: [], adultConfirmed: false };
}
