import jokesRaw from '@/data/jokes.json';
import topics from '@/data/jokeTopics.json';
import { dayKey, hashString, mulberry32 } from '@/shared/lib/random';

export type JokeLevel = 'kids' | 'family' | 'adult';
export type JokeLength = 'short' | 'medium' | 'long';

export interface Joke {
  id: string;
  topic: string;
  level: JokeLevel;
  tags: string[];
  text: string;
}

export const JOKES = jokesRaw as Joke[];
export const JOKE_TOPICS = topics as Record<string, string>;
export const JOKE_BY_ID: Record<string, Joke> = Object.fromEntries(JOKES.map((j) => [j.id, j]));

export const TOPIC_EMOJI: Record<string, string> = {
  shtirlitz: '🕵️', vovochka: '👦', chapaev: '🐎', tesha: '👵', rybalka: '🎣', armiya: '🪖', dacha: '🥒',
  vrachi: '🩺', studenty: '🎓', programmisty: '💻', sovetskie: '☭', zhivotnye: '🐻', semya: '👨‍👩‍👧',
  absurd: '🌀', rabota: '💼', gai: '🚓', ohota: '🦆', 'novye-russkie': '💰', pensionery: '🧓', shkola: '🏫',
};

export function lengthOf(j: Joke): JokeLength {
  const n = j.text.length;
  if (n <= 150) return 'short';
  if (n <= 280) return 'medium';
  return 'long';
}

export const LENGTH_LABELS: Record<JokeLength, string> = {
  short: 'Короткий — за столом',
  medium: 'Средний',
  long: 'Длинный — с выражением',
};

export const LEVEL_LABELS: Record<JokeLevel, string> = {
  kids: 'Детский',
  family: 'Семейный',
  adult: 'Взрослый юмор',
};

/** Подходит ли анекдот под выбранный «для кого»: детский ⊂ семейный ⊂ взрослый. */
export function levelAllowed(l: JokeLevel, max: JokeLevel): boolean {
  const order: JokeLevel[] = ['kids', 'family', 'adult'];
  return order.indexOf(l) <= order.indexOf(max);
}

export function levelFits(j: Joke, max: JokeLevel): boolean {
  return levelAllowed(j.level, max);
}

/** Анекдот дня — детерминированно по дате. */
export function jokeOfDay(date = new Date(), pool: Joke[] = JOKES.filter((j) => j.level !== 'adult')): Joke {
  const rnd = mulberry32(hashString('joke-' + dayKey(date)));
  return pool[Math.floor(rnd() * pool.length)];
}
