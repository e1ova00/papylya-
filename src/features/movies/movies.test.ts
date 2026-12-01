import { describe, expect, it } from 'vitest';
import { MOVIES } from './data';
import { emptyQuery, queryFromMoods, rankMovies } from './ranking';
import { parseVibe } from './vibeParser';

const top = (q: ReturnType<typeof emptyQuery>, n = 10, adult = false) => rankMovies(MOVIES, q, { excludeAdult: !adult }).slice(0, n).map((r) => r.movie);

describe('ранжирование фильмов', () => {
  it('никогда не возвращает пустой список', () => {
    const q = emptyQuery();
    q.scales = { scary: 5, funny: 5, romantic: 5, heavy: 0 };
    q.maxMin = 30;
    q.eras = ['old'];
    expect(rankMovies(MOVIES, q).length).toBeGreaterThan(100);
  });

  it('«посмеяться» поднимает комедии', () => {
    const list = top(queryFromMoods(['laugh']));
    expect(list.every((m) => m.scales.funny >= 4)).toBe(true);
  });

  it('с детьми — без 16+ и 18+ в топе', () => {
    const q = emptyQuery();
    q.audience = 'kids';
    q.scales = { spectacle: 5 };
    expect(top(q, 20).every((m) => !/16\+|18\+/.test(m.age))).toBe(true);
  });

  it('просмотренное опускается ниже', () => {
    const q = queryFromMoods(['laugh']);
    const first = rankMovies(MOVIES, q)[0].movie;
    const after = rankMovies(MOVIES, q, { watched: [first.id] });
    expect(after.findIndex((r) => r.movie.id === first.id)).toBeGreaterThan(0);
  });

  it('18+ скрываются при excludeAdult', () => {
    const list = rankMovies(MOVIES, emptyQuery(), { excludeAdult: true });
    expect(list.some((r) => r.movie.age === '18+')).toBe(false);
  });

  it('длительность — мягкий фильтр: короткие выше', () => {
    const q = queryFromMoods(['laugh']);
    q.maxMin = 90;
    const list = top(q, 10);
    expect(list.filter((m) => m.min <= 100).length).toBeGreaterThanOrEqual(7);
  });
});

describe('парсер вайб-запросов', () => {
  it('«хочу, чтобы мой ребёнок офигел» → дети + зрелищно', () => {
    const r = parseVibe('хочу, чтобы мой ребёнок офигел');
    expect(r.query.audience).toBe('kids');
    expect(r.query.scales.spectacle).toBe(5);
    const list = top(r.query, 10);
    expect(list.some((m) => m.tags.includes('kid-wow'))).toBe(true);
  });

  it('«что-нибудь смешное советское с семьёй»', () => {
    const r = parseVibe('что-нибудь смешное советское с семьёй');
    expect(r.query.scales.funny).toBe(5);
    expect(r.query.origins).toContain('soviet');
    expect(r.query.audience).toBe('family');
    expect(top(r.query, 5).every((m) => m.origin === 'soviet')).toBe(true);
  });

  it('отрицание: «не страшно»', () => {
    const r = parseVibe('приключения но не страшное');
    expect(r.query.scales.scary).toBe(0);
    expect(r.query.tags).toContain('adventure');
  });

  it('поплакать вдвоём', () => {
    const r = parseVibe('хочу поплакать с женой');
    expect(r.query.audience).toBe('partner');
    expect(r.query.scales.touching).toBe(5);
  });

  it('новый год не путается с «новым» кино', () => {
    const r = parseVibe('что посмотреть на новый год');
    expect(r.query.tags).toContain('new-year');
    expect(r.query.eras).not.toContain('new');
  });

  it('короткое — ограничение длительности', () => {
    expect(parseVibe('что-нибудь короткое перед сном').query.maxMin).toBe(90);
  });
});
