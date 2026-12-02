// Состояние конструктора настроения (в памяти — сохраняется при переходах между экранами).
import { create } from 'zustand';
import { MOODS, emptyQuery, type VibeQuery } from './ranking';
import type { AudienceKey, Era, Origin, ScaleKey } from './types';

interface FiltersState {
  q: VibeQuery;
  moods: string[];
  text: string;
  touched: boolean;
  setText(t: string): void;
  toggleMood(id: string): void;
  merge(part: VibeQuery): void;
  setScale(k: ScaleKey, v: number | null): void;
  setAudience(a: AudienceKey | null): void;
  setMaxMin(m: number | null): void;
  toggleEra(e: Era): void;
  toggleOrigin(o: Origin): void;
  removeTag(t: string): void;
  reset(): void;
}

export const useMovieFilters = create<FiltersState>()((set) => ({
  q: emptyQuery(),
  moods: [],
  text: '',
  touched: false,
  setText: (text) => set({ text }),
  toggleMood: (id) =>
    set((s) => {
      const p = MOODS.find((m) => m.id === id);
      if (!p) return s;
      const q: VibeQuery = { ...s.q, scales: { ...s.q.scales }, tags: [...s.q.tags] };
      if (s.moods.includes(id)) {
        for (const k of Object.keys(p.scales ?? {}) as ScaleKey[]) delete q.scales[k];
        q.tags = q.tags.filter((t) => !(p.tags ?? []).includes(t));
        if (p.audience && q.audience === p.audience) q.audience = null;
        return { q, moods: s.moods.filter((m) => m !== id), touched: true };
      }
      for (const [k, v] of Object.entries(p.scales ?? {}) as Array<[ScaleKey, number]>) q.scales[k] = v;
      for (const t of p.tags ?? []) if (!q.tags.includes(t)) q.tags.push(t);
      if (p.audience) q.audience = p.audience;
      return { q, moods: [...s.moods, id], touched: true };
    }),
  merge: (part) =>
    set((s) => ({
      touched: true,
      q: {
        scales: { ...s.q.scales, ...part.scales },
        tags: [...new Set([...s.q.tags, ...part.tags])],
        audience: part.audience ?? s.q.audience,
        maxMin: part.maxMin ?? s.q.maxMin,
        eras: [...new Set([...s.q.eras, ...part.eras])],
        origins: [...new Set([...s.q.origins, ...part.origins])],
      },
    })),
  setScale: (k, v) =>
    set((s) => {
      const scales = { ...s.q.scales };
      if (v === null) delete scales[k];
      else scales[k] = v;
      return { q: { ...s.q, scales }, touched: true };
    }),
  setAudience: (audience) => set((s) => ({ q: { ...s.q, audience }, touched: true })),
  setMaxMin: (maxMin) => set((s) => ({ q: { ...s.q, maxMin }, touched: true })),
  toggleEra: (e) => set((s) => ({ q: { ...s.q, eras: s.q.eras.includes(e) ? s.q.eras.filter((x) => x !== e) : [...s.q.eras, e] }, touched: true })),
  toggleOrigin: (o) =>
    set((s) => ({ q: { ...s.q, origins: s.q.origins.includes(o) ? s.q.origins.filter((x) => x !== o) : [...s.q.origins, o] }, touched: true })),
  removeTag: (t) => set((s) => ({ q: { ...s.q, tags: s.q.tags.filter((x) => x !== t) }, touched: true })),
  reset: () => set({ q: emptyQuery(), moods: [], text: '', touched: false }),
}));

export function activeFilterCount(q: VibeQuery): number {
  return Object.keys(q.scales).length + (q.audience ? 1 : 0) + q.tags.length + (q.maxMin ? 1 : 0) + q.eras.length + q.origins.length;
}
