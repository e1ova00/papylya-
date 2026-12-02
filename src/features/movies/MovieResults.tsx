import { SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdultAllowed, useApp, useProfileData } from '@/store/app';
import { Button, Chip, EmptyState, Screen } from '@/shared/ui';
import { contextMovieQuery } from '@/features/home/recommendations';
import { MOVIES } from './data';
import { isEmptyQuery, rankMovies } from './ranking';
import { useMovieFilters } from './filters';
import { AUDIENCES, ERAS, ORIGINS, SCALES, type ScaleKey } from './types';
import { MOVIE_TAGS } from './tags';
import { MovieCardSmall } from './MovieCardSmall';

export default function MovieResults() {
  const nav = useNavigate();
  const context = useApp((s) => s.context);
  const data = useProfileData();
  const adult = useAdultAllowed();
  const f = useMovieFilters();
  const [limit, setLimit] = useState(18);
  const empty = isEmptyQuery(f.q);

  const ranked = useMemo(
    () => rankMovies(MOVIES, empty ? contextMovieQuery(context) : f.q, { watched: data.watched, favorites: data.favMovies, excludeAdult: !adult }),
    [f.q, empty, context, data.watched, data.favMovies, adult],
  );

  const chips: Array<{ key: string; label: string; remove: () => void }> = [];
  for (const [k, v] of Object.entries(f.q.scales) as Array<[ScaleKey, number]>) {
    const s = SCALES.find((x) => x.key === k)!;
    chips.push({ key: 's-' + k, label: `${s.label} ${v >= 3 ? '↑' : '↓'}`, remove: () => f.setScale(k, null) });
  }
  if (f.q.audience) chips.push({ key: 'a', label: AUDIENCES.find((x) => x.key === f.q.audience)!.label, remove: () => f.setAudience(null) });
  for (const t of f.q.tags) chips.push({ key: 't-' + t, label: MOVIE_TAGS[t] ?? t, remove: () => f.removeTag(t) });
  if (f.q.maxMin) chips.push({ key: 'm', label: `до ${f.q.maxMin === 90 ? '1,5 ч' : '2 ч'}`, remove: () => f.setMaxMin(null) });
  for (const e of f.q.eras) chips.push({ key: 'e-' + e, label: ERAS.find((x) => x.id === e)!.label, remove: () => f.toggleEra(e) });
  for (const o of f.q.origins) chips.push({ key: 'o-' + o, label: ORIGINS.find((x) => x.id === o)!.label, remove: () => f.toggleOrigin(o) });

  return (
    <Screen
      back="/movies"
      title="Подборка"
      subtitle={empty ? 'Под вашу компанию — сверху самое подходящее' : 'Отсортировано по совпадению вайба'}
      right={
        <Button variant="secondary" icon={<SlidersHorizontal size={16} />} onClick={() => nav('/movies')}>
          Настроение
        </Button>
      }
    >
      {chips.length > 0 && (
        <div className="row row--wrap active-chips">
          {chips.map((c) => (
            <Chip key={c.key} small active color="#ffffff" onRemove={c.remove}>
              {c.label}
            </Chip>
          ))}
        </div>
      )}
      {ranked.length === 0 ? (
        <EmptyState emoji="🍿" title="Ничего не нашлось" hint="Уберите пару фильтров" glow="movies" />
      ) : (
        <div className="movie-grid">
          {ranked.slice(0, limit).map((r) => (
            <MovieCardSmall key={r.movie.id} movie={r.movie} match={empty ? undefined : r.match} wide />
          ))}
        </div>
      )}
      {limit < ranked.length && (
        <Button variant="secondary" block className="mt-5" onClick={() => setLimit((l) => l + 18)}>
          Показать ещё
        </Button>
      )}
    </Screen>
  );
}
