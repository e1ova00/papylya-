// Шкалы вайба: каждая 0–5. Порядок в JSON-массиве "s" строго такой:
export const SCALES = [
  { key: 'funny', label: 'Смешно', short: 'Смех', emoji: '😂' },
  { key: 'cozy', label: 'Уютно', short: 'Уют', emoji: '🧸' },
  { key: 'touching', label: 'Трогательно', short: 'Слёзы', emoji: '🥹' },
  { key: 'tense', label: 'Напряжённо', short: 'Напряг', emoji: '😬' },
  { key: 'scary', label: 'Страшно', short: 'Страх', emoji: '👻' },
  { key: 'inspiring', label: 'Вдохновляюще', short: 'Вдохн.', emoji: '✨' },
  { key: 'romantic', label: 'Романтично', short: 'Любовь', emoji: '💘' },
  { key: 'spectacle', label: 'Зрелищно', short: 'Вау', emoji: '🤯' },
  { key: 'thoughtful', label: 'Задумчиво', short: 'Мозг', emoji: '🧠' },
  { key: 'energy', label: 'Энергия и темп', short: 'Темп', emoji: '⚡' },
  { key: 'heavy', label: 'Тяжесть', short: 'Тяжесть', emoji: '🪨' },
] as const;

export type ScaleKey = (typeof SCALES)[number]['key'];

// С кем смотреть: массив "w" из 6 значений 0–5 в таком порядке:
export const AUDIENCES = [
  { key: 'kids', label: 'С детьми', emoji: '🧒' },
  { key: 'family', label: 'С семьёй', emoji: '👨‍👩‍👧' },
  { key: 'partner', label: 'С партнёром', emoji: '💞' },
  { key: 'friends', label: 'С друзьями', emoji: '🍻' },
  { key: 'solo', label: 'Одному', emoji: '🛋️' },
  { key: 'parents', label: 'С родителями', emoji: '👵' },
] as const;

export type AudienceKey = (typeof AUDIENCES)[number]['key'];

export type Era = 'old' | '80-90' | '2000s' | 'new';
export type Origin = 'soviet' | 'russian' | 'foreign';

export interface MovieRaw {
  id: string;
  title: string;
  orig?: string;
  year: number;
  country: string;
  min: number;
  genres: string[];
  age: string;
  vibe: string;
  s: number[];
  w: number[];
  tags: string[];
  /** Необязательно: точное название статьи Википедии (ru), если автоматический поиск промахивается */
  wiki?: string;
}

export interface Movie extends MovieRaw {
  era: Era;
  origin: Origin;
  scales: Record<ScaleKey, number>;
  aud: Record<AudienceKey, number>;
}

export const ERAS: Array<{ id: Era; label: string }> = [
  { id: 'old', label: 'Старое кино' },
  { id: '80-90', label: '80–90-е' },
  { id: '2000s', label: '2000-е' },
  { id: 'new', label: 'Новое' },
];

export const ORIGINS: Array<{ id: Origin; label: string }> = [
  { id: 'soviet', label: 'Советское' },
  { id: 'russian', label: 'Российское' },
  { id: 'foreign', label: 'Зарубежное' },
];

export function eraOf(year: number): Era {
  if (year < 1980) return 'old';
  if (year < 2000) return '80-90';
  if (year < 2013) return '2000s';
  return 'new';
}

export function originOf(country: string): Origin {
  if (/СССР/i.test(country)) return 'soviet';
  if (/Россия/i.test(country)) return 'russian';
  return 'foreign';
}
