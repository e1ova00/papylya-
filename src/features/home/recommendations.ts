// Логика подстройки приложения под контекст «С кем ты сегодня?».
// Здесь собраны все правила: порядок блоков главной, подборка фильмов, сортировка игр,
// сценарии и варианты колеса по умолчанию.
import type { ContextMode } from '@/store/types';
import { GAMES, type GameMeta, type GameTag } from '@/features/games/meta';
import { emptyQuery, type VibeQuery } from '@/features/movies/ranking';

export type HomeBlock = 'scenarios' | 'jokeOfDay' | 'movies' | 'games' | 'toast' | 'wheel';

export const HOME_LAYOUT: Record<ContextMode, HomeBlock[]> = {
  family: ['scenarios', 'movies', 'games', 'jokeOfDay', 'wheel'],
  friends: ['scenarios', 'games', 'toast', 'movies', 'jokeOfDay', 'wheel'],
  partner: ['scenarios', 'movies', 'games', 'wheel', 'jokeOfDay'],
  solo: ['scenarios', 'movies', 'jokeOfDay', 'games', 'toast'],
};

export type ScenarioId = 'movie' | 'play' | 'wheel' | 'toast' | 'joke' | 'together';

export interface Scenario {
  id: ScenarioId;
  title: string;
  time: string;
  emoji: string;
  glow: string;
  route: string;
}

const SCENARIOS: Record<ScenarioId, Scenario> = {
  movie: { id: 'movie', title: 'Подобрать фильм', time: 'по вайбу', emoji: '🍿', glow: 'var(--glow-movies)', route: '/movies' },
  play: { id: 'play', title: 'Сыграть', time: 'для компании', emoji: '🎲', glow: 'var(--glow-games)', route: '/games' },
  wheel: { id: 'wheel', title: 'Крутить колесо', time: 'чем займёмся?', emoji: '🎡', glow: 'var(--glow-wheel)', route: '/wheel' },
  toast: { id: 'toast', title: 'Сказать тост', time: 'очень смешной', emoji: '🥂', glow: 'var(--glow-toasts)', route: '/toasts' },
  joke: { id: 'joke', title: 'Анекдот', time: 'с озвучкой', emoji: '🦫', glow: 'var(--glow-jokes)', route: '/jokes' },
  together: { id: 'together', title: 'Выбрать фильм вместе', time: 'свайпами', emoji: '💞', glow: 'var(--glow-toasts)', route: '/movies/together' },
};

const SCENARIO_ORDER: Record<ContextMode, ScenarioId[]> = {
  family: ['movie', 'play', 'wheel', 'toast', 'joke'],
  friends: ['play', 'toast', 'wheel', 'movie', 'joke'],
  partner: ['together', 'movie', 'play', 'wheel', 'toast'],
  solo: ['movie', 'joke', 'wheel', 'toast', 'play'],
};

export function scenariosFor(c: ContextMode): Scenario[] {
  return SCENARIO_ORDER[c].map((id) => SCENARIOS[id]);
}

/** Базовый вайб-запрос для подборки фильмов на главной. */
export function contextMovieQuery(c: ContextMode): VibeQuery {
  const q = emptyQuery();
  switch (c) {
    case 'family':
      q.audience = 'family';
      q.scales = { cozy: 4, heavy: 1 };
      q.tags = ['plaid', 'kid-wow', 'family-values'];
      break;
    case 'friends':
      q.audience = 'friends';
      q.scales = { funny: 4, energy: 4 };
      q.tags = ['laugh-out', 'action'];
      break;
    case 'partner':
      q.audience = 'partner';
      q.scales = { romantic: 4, cozy: 3 };
      q.tags = ['date'];
      break;
    case 'solo':
      q.audience = 'solo';
      q.scales = { thoughtful: 3 };
      q.tags = ['smart', 'cult'];
      break;
  }
  return q;
}

export const CONTEXT_MOVIE_TITLE: Record<ContextMode, string> = {
  family: 'Семейное кино на вечер',
  friends: 'Кино для компании',
  partner: 'Кино для двоих',
  solo: 'Кино для себя',
};

const GAME_PRIORITY: Record<ContextMode, Array<GameMeta['id']>> = {
  family: ['emoji', 'crocodile', 'alias', 'hat'],
  friends: ['alias', 'hat', 'crocodile', 'emoji'],
  partner: ['emoji', 'crocodile', 'hat', 'alias'],
  solo: ['emoji', 'alias', 'crocodile', 'hat'],
};

const CONTEXT_TAG: Record<ContextMode, GameTag> = { family: 'family', friends: 'friends', partner: 'pair', solo: 'kids' };

export function gamesFor(c: ContextMode): GameMeta[] {
  const order = GAME_PRIORITY[c];
  return [...GAMES].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

export function gameFits(g: GameMeta, c: ContextMode): boolean {
  if (c === 'solo') return g.minPlayers <= 1;
  if (c === 'partner') return g.minPlayers <= 2;
  return g.tags.includes(CONTEXT_TAG[c]);
}

export interface WheelOption {
  id: string;
  label: string;
  emoji: string;
  route?: string;
}

export const ALL_WHEEL_OPTIONS: WheelOption[] = [
  { id: 'movie', label: 'Смотрим фильм', emoji: '🍿', route: '/movies' },
  { id: 'alias', label: 'Играем в Элиас', emoji: '🗣️', route: '/games/alias' },
  { id: 'crocodile', label: 'Крокодил', emoji: '🐊', route: '/games/crocodile' },
  { id: 'hat', label: 'Шляпа', emoji: '🎩', route: '/games/hat' },
  { id: 'emoji', label: 'Угадай фильм по эмодзи', emoji: '🎬', route: '/games/emoji' },
  { id: 'jokes', label: 'Читаем анекдоты', emoji: '😂', route: '/jokes' },
  { id: 'toasts', label: 'Говорим тосты', emoji: '🥂', route: '/toasts' },
  { id: 'walk', label: 'Гуляем', emoji: '🚶' },
  { id: 'tea', label: 'Пьём чай и болтаем', emoji: '🫖' },
];

const WHEEL_DEFAULTS: Record<ContextMode, string[]> = {
  family: ['movie', 'crocodile', 'emoji', 'jokes', 'walk', 'tea', 'alias'],
  friends: ['alias', 'hat', 'crocodile', 'toasts', 'movie', 'jokes', 'emoji'],
  partner: ['movie', 'walk', 'tea', 'emoji', 'crocodile', 'jokes'],
  solo: ['movie', 'jokes', 'walk', 'tea', 'emoji'],
};

export function defaultWheel(c: ContextMode): WheelOption[] {
  return WHEEL_DEFAULTS[c].map((id) => ALL_WHEEL_OPTIONS.find((o) => o.id === id)!).filter(Boolean);
}
