// Локальный парсер текстового запроса «хочу, чтобы мой ребёнок офигел» → фильтры вайба.
import { normalize, stem } from '@/shared/lib/text';
import { emptyQuery, type VibeQuery } from './ranking';
import type { ScaleKey } from './types';
import { VIBE_RULES, type VibeEffect } from './vibeDictionary';

const NEGATIONS = new Set(['не', 'без', 'никаких', 'ни', 'нет', 'поменьше', 'меньше']);

interface Compiled {
  keys: string[];
  effect: VibeEffect;
  phrase: string;
}

function keyOf(word: string): string {
  return stem(word);
}

const COMPILED: Compiled[] = VIBE_RULES.flatMap((r) =>
  r.p.map((phrase) => ({ phrase, keys: normalize(phrase).split(' ').filter(Boolean).map(keyOf), effect: r.e })),
).sort((a, b) => b.keys.length - a.keys.length || b.phrase.length - a.phrase.length);

function tokenMatches(token: string, key: string): boolean {
  const st = stem(token);
  if (st === key) return true;
  if (key.length >= 5 && (token.startsWith(key) || st.startsWith(key))) return true;
  if (st.length >= 5 && key.startsWith(st)) return true;
  return false;
}

export interface ParseResult {
  query: VibeQuery;
  matched: string[];
  /** Кусочки запроса, которые похожи на название фильма */
  rest: string;
}

export function parseVibe(text: string): ParseResult {
  const tokens = normalize(text).split(' ').filter(Boolean);
  const used = new Array(tokens.length).fill(false);
  const q = emptyQuery();
  const matched: string[] = [];

  for (const rule of COMPILED) {
    for (let i = 0; i < tokens.length; i++) {
      // ищем последовательность ключей фразы, допускаем 1 «лишнее» слово между ними
      let ti = i;
      const span: number[] = [];
      let ok = true;
      for (let k = 0; k < rule.keys.length; k++) {
        let found = -1;
        for (let j = ti; j < Math.min(tokens.length, ti + (k === 0 ? 1 : 2)); j++) {
          if (!used[j] && tokenMatches(tokens[j], rule.keys[k])) {
            found = j;
            break;
          }
        }
        if (found < 0) {
          ok = false;
          break;
        }
        span.push(found);
        ti = found + 1;
      }
      if (!ok) continue;
      span.forEach((j) => (used[j] = true));
      const negated = span[0] > 0 && NEGATIONS.has(tokens[span[0] - 1]);
      if (negated) used[span[0] - 1] = true;
      applyEffect(q, rule.effect, negated);
      matched.push((negated ? 'не ' : '') + rule.phrase);
    }
  }

  const rest = tokens.filter((_, i) => !used[i]).join(' ');
  return { query: q, matched, rest };
}

function applyEffect(q: VibeQuery, e: VibeEffect, negated: boolean): void {
  if (negated) {
    // «не страшно», «без слёз», «не тяжёлое» → соответствующие шкалы вниз
    for (const k of Object.keys(e.s ?? {}) as ScaleKey[]) {
      const v = e.s![k]!;
      q.scales[k] = v >= 3 ? 0 : 4;
    }
    return;
  }
  for (const [k, v] of Object.entries(e.s ?? {}) as Array<[ScaleKey, number]>) {
    const prev = q.scales[k];
    q.scales[k] = prev === undefined ? v : v <= 1 || prev <= 1 ? Math.min(prev, v) : Math.max(prev, v);
  }
  for (const t of e.t ?? []) if (!q.tags.includes(t)) q.tags.push(t);
  if (e.a && !q.audience) q.audience = e.a;
  if (e.max) q.maxMin = q.maxMin ? Math.min(q.maxMin, e.max) : e.max;
  for (const x of e.era ?? []) if (!q.eras.includes(x)) q.eras.push(x);
  for (const x of e.origin ?? []) if (!q.origins.includes(x)) q.origins.push(x);
}
