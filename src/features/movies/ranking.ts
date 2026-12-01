// Ранжирование фильмов по похожести вайба. Не жёсткая фильтрация:
// каждый фильм получает оценку, поэтому выдача никогда не бывает пустой.
import type { AudienceKey, Era, Movie, Origin, ScaleKey } from './types';

export interface VibeQuery {
  /** Желаемые значения шкал 0–5. Отсутствующая шкала = «неважно». */
  scales: Partial<Record<ScaleKey, number>>;
  audience?: AudienceKey | null;
  tags: string[];
  maxMin?: number | null;
  eras: Era[];
  origins: Origin[];
}

export interface RankOptions {
  watched?: string[];
  favorites?: string[];
  excludeAdult?: boolean;
  excludeIds?: string[];
}

export interface Ranked {
  movie: Movie;
  score: number;
  /** 0–100 для отображения «совпадение вайба» */
  match: number;
}

export const emptyQuery = (): VibeQuery => ({ scales: {}, audience: null, tags: [], maxMin: null, eras: [], origins: [] });

export function isEmptyQuery(q: VibeQuery): boolean {
  return !Object.keys(q.scales).length && !q.audience && !q.tags.length && !q.maxMin && !q.eras.length && !q.origins.length;
}

/** Шкалы, где «больше, чем просили» почти не мешает (если хочу посмеяться — очень смешно тоже ок). */
const UPWARD_OK: ScaleKey[] = ['funny', 'cozy', 'inspiring', 'spectacle', 'romantic', 'touching'];

export function scoreMovie(m: Movie, q: VibeQuery, opt: RankOptions = {}): number {
  let score = 0;
  let weight = 0;

  // 1. Шкалы вайба — взвешенное расстояние
  for (const [k, target] of Object.entries(q.scales) as Array<[ScaleKey, number]>) {
    const v = m.scales[k];
    let diff = v - target;
    if (diff > 0 && UPWARD_OK.includes(k)) diff *= 0.35;
    // Если просили «поменьше» (target ≤ 1), превышение штрафуем сильнее
    const w = target <= 1 ? 1.4 : target >= 4 ? 1.6 : 1;
    score += w * (1 - (diff * diff) / 25);
    weight += w;
  }
  let base = weight ? score / weight : 0.6;

  // 2. С кем смотрим
  if (q.audience) {
    const a = m.aud[q.audience];
    base += (a - 2.5) * 0.09;
    if (q.audience === 'kids') {
      if (/16\+|18\+/.test(m.age)) base -= 0.6;
      else if (m.age === '12+') base -= 0.12;
      base -= m.scales.scary * 0.04 + m.scales.heavy * 0.03;
    }
  }

  // 3. Теги-ощущения
  if (q.tags.length) {
    const hits = q.tags.filter((t) => m.tags.includes(t)).length;
    base += hits * 0.12 - (hits === 0 ? 0.05 : 0);
  }

  // 4. Длительность — мягкий штраф
  if (q.maxMin && m.min > q.maxMin) base -= Math.min(0.5, ((m.min - q.maxMin) / 60) * 0.35);

  // 5. Эпоха и происхождение
  if (q.eras.length && !q.eras.includes(m.era)) base -= 0.22;
  if (q.origins.length && !q.origins.includes(m.origin)) base -= 0.22;

  // 6. Персональное
  if (opt.watched?.includes(m.id)) base -= 0.3;
  if (opt.favorites?.includes(m.id)) base += 0.03;

  return base;
}

export function rankMovies(movies: Movie[], q: VibeQuery, opt: RankOptions = {}): Ranked[] {
  const list = movies.filter((m) => !(opt.excludeAdult && m.age === '18+') && !opt.excludeIds?.includes(m.id));
  const scored = list.map((movie) => ({ movie, score: scoreMovie(movie, q, opt) }));
  scored.sort((a, b) => b.score - a.score || b.movie.year - a.movie.year);
  const max = scored[0]?.score ?? 1;
  const min = scored[scored.length - 1]?.score ?? 0;
  return scored.map((s) => ({
    ...s,
    match: Math.round(55 + 44 * ((s.score - min) / Math.max(0.0001, max - min))),
  }));
}

// Пресеты-тумблеры «Хочу…»
export interface MoodPreset {
  id: string;
  label: string;
  emoji: string;
  scales?: Partial<Record<ScaleKey, number>>;
  tags?: string[];
  audience?: AudienceKey;
}

export const MOODS: MoodPreset[] = [
  { id: 'laugh', label: 'Хочу посмеяться', emoji: '😂', scales: { funny: 5 }, tags: ['laugh-out'] },
  { id: 'cry', label: 'Хочу поплакать', emoji: '🥹', scales: { touching: 5 }, tags: ['cry'] },
  { id: 'goose', label: 'Чтобы мурашки', emoji: '⚡', scales: { inspiring: 4, tense: 3 }, tags: ['goosebumps'] },
  { id: 'kidwow', label: 'Чтобы ребёнок офигел', emoji: '🤩', scales: { spectacle: 5, energy: 4 }, tags: ['kid-wow'], audience: 'kids' },
  { id: 'light', label: 'Лёгкое, без загруза', emoji: '🪶', scales: { heavy: 0, thoughtful: 1 }, tags: ['half-eye', 'feelgood'] },
  { id: 'plaid', label: 'Как плед и какао', emoji: '☕', scales: { cozy: 5, heavy: 0 }, tags: ['plaid'] },
  { id: 'romance', label: 'Романтика', emoji: '💘', scales: { romantic: 5 }, tags: ['date'] },
  { id: 'scary', label: 'Пощекотать нервы', emoji: '👻', scales: { scary: 4, tense: 4 }, tags: ['horror'] },
  { id: 'brain', label: 'Взорвать мозг', emoji: '🧠', scales: { thoughtful: 5 }, tags: ['mindblow', 'twist'] },
  { id: 'wow', label: 'Вау-зрелище', emoji: '🎆', scales: { spectacle: 5 }, tags: ['epic', 'visual'] },
  { id: 'drive', label: 'Драйв и экшн', emoji: '🏎️', scales: { energy: 5, tense: 3 }, tags: ['action'] },
  { id: 'inspire', label: 'Вдохновиться', emoji: '✨', scales: { inspiring: 5 }, tags: ['live'] },
  { id: 'nostalgia', label: 'Ностальгия', emoji: '📼', tags: ['nostalgia', 'cult'] },
  { id: 'newyear', label: 'Новогоднее', emoji: '🎄', scales: { cozy: 4 }, tags: ['new-year'] },
];

/** Собрать запрос из выбранных пресетов (значения шкал усредняются по максимуму). */
export function queryFromMoods(ids: string[], base: VibeQuery = emptyQuery()): VibeQuery {
  const q: VibeQuery = { ...base, scales: { ...base.scales }, tags: [...base.tags] };
  for (const id of ids) {
    const p = MOODS.find((m) => m.id === id);
    if (!p) continue;
    for (const [k, v] of Object.entries(p.scales ?? {}) as Array<[ScaleKey, number]>) {
      const prev = q.scales[k];
      q.scales[k] = prev === undefined ? v : v <= 1 || prev <= 1 ? Math.min(prev, v) : Math.max(prev, v);
    }
    for (const t of p.tags ?? []) if (!q.tags.includes(t)) q.tags.push(t);
    if (p.audience && !q.audience) q.audience = p.audience;
  }
  return q;
}
