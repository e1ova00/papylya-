// Постеры из Википедии (REST API без ключей) с кэшем и очередью запросов.
import { readJSON, writeJSON } from '@/shared/lib/storage';
import { hashString } from '@/shared/lib/random';
import type { Movie } from './types';

const CACHE_KEY = 'papulya-posters-v1';
let cache: Record<string, string> = readJSON(CACHE_KEY, {});
const inflight = new Map<string, Promise<string>>();
const queue: Array<() => void> = [];
let active = 0;
const MAX = 4;

function schedule<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const run = () => {
      active++;
      fn()
        .then(resolve, reject)
        .finally(() => {
          active--;
          queue.shift()?.();
        });
    };
    if (active < MAX) run();
    else queue.push(run);
  });
}

function candidates(m: Movie): Array<[string, string]> {
  const c: Array<[string, string]> = [];
  if (m.wiki) c.push(['ru', m.wiki]);
  c.push(['ru', `${m.title} (фильм, ${m.year})`], ['ru', `${m.title} (мультфильм)`], ['ru', `${m.title} (фильм)`], ['ru', m.title]);
  if (m.orig) c.push(['en', `${m.orig} (${m.year} film)`], ['en', `${m.orig} (film)`], ['en', m.orig]);
  return c;
}

const FILM_RE = /фильм|мультфильм|кинокомеди|телефильм|сериал|film|movie|animated|series/i;

async function tryOne(lang: string, title: string): Promise<string> {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) return '';
  const j = (await res.json()) as { type?: string; description?: string; extract?: string; thumbnail?: { source: string } };
  if (j.type === 'disambiguation' || !j.thumbnail?.source) return '';
  if (!FILM_RE.test(`${j.description ?? ''} ${j.extract ?? ''}`)) return '';
  return j.thumbnail.source.replace(/\/(\d+)px-/, '/400px-');
}

export function getCachedPoster(m: Movie): string | undefined {
  return cache[m.id];
}

export function fetchPoster(m: Movie): Promise<string> {
  if (m.id in cache) return Promise.resolve(cache[m.id]);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve('');
  const existing = inflight.get(m.id);
  if (existing) return existing;
  const p = schedule(async () => {
    for (const [lang, title] of candidates(m)) {
      try {
        const src = await tryOne(lang, title);
        if (src) return src;
      } catch {
        /* сеть недоступна — пробуем дальше / фолбэк */
      }
    }
    return '';
  }).then((src) => {
    cache = { ...readJSON(CACHE_KEY, {}), ...cache, [m.id]: src };
    writeJSON(CACHE_KEY, cache);
    inflight.delete(m.id);
    return src;
  });
  inflight.set(m.id, p);
  return p;
}

const PALETTE = ['#FF8A3D', '#FF6B8B', '#9B7BFF', '#45D6C4', '#FFD36B', '#3D5AFE', '#F472B6', '#3DDC97'];

/** Цвет свечения для фильма (если постер не дал цвета). */
export function movieColor(m: Movie): string {
  return PALETTE[hashString(m.id) % PALETTE.length];
}

/** Средний цвет изображения (нужен CORS — у upload.wikimedia.org он открыт). */
export function averageColor(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = 16;
          c.height = 16;
          const ctx = c.getContext('2d');
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0, 16, 16);
          const d = ctx.getImageData(0, 0, 16, 16).data;
          let r = 0, g = 0, b = 0, n = 0;
          for (let i = 0; i < d.length; i += 4) {
            const mx = Math.max(d[i], d[i + 1], d[i + 2]);
            const mn = Math.min(d[i], d[i + 1], d[i + 2]);
            const w = 1 + (mx - mn) / 32; // насыщенные пиксели важнее
            r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w; n += w;
          }
          const boost = (v: number) => Math.min(255, Math.round((v / n) * 1.25 + 20));
          resolve(`rgb(${boost(r)}, ${boost(g)}, ${boost(b)})`);
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}
