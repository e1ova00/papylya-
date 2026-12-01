import soviet from '@/data/movies/soviet.json';
import russian from '@/data/movies/russian.json';
import animation from '@/data/movies/animation.json';
import blockbusters from '@/data/movies/blockbusters.json';
import comedy from '@/data/movies/comedy.json';
import drama from '@/data/movies/drama.json';
import more from '@/data/movies/more.json';
import { AUDIENCES, SCALES, eraOf, originOf, type AudienceKey, type Movie, type MovieRaw, type ScaleKey } from './types';

function enrich(m: MovieRaw): Movie {
  const scales = {} as Record<ScaleKey, number>;
  SCALES.forEach((s, i) => (scales[s.key] = m.s[i] ?? 0));
  const aud = {} as Record<AudienceKey, number>;
  AUDIENCES.forEach((a, i) => (aud[a.key] = m.w[i] ?? 0));
  return { ...m, era: eraOf(m.year), origin: originOf(m.country), scales, aud };
}

const RAW: MovieRaw[] = [
  ...(soviet as MovieRaw[]),
  ...(russian as MovieRaw[]),
  ...(animation as MovieRaw[]),
  ...(blockbusters as MovieRaw[]),
  ...(comedy as MovieRaw[]),
  ...(drama as MovieRaw[]),
  ...(more as MovieRaw[]),
];

export const MOVIES: Movie[] = RAW.map(enrich);
export const MOVIE_BY_ID: Record<string, Movie> = Object.fromEntries(MOVIES.map((m) => [m.id, m]));

export function isAdultMovie(m: Movie): boolean {
  return m.age === '18+';
}

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const mm = min % 60;
  if (!h) return `${mm} мин`;
  return mm ? `${h} ч ${mm} мин` : `${h} ч`;
}
