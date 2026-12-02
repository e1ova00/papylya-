import { Icon3D } from '@/shared/ui/Icon3D';
import { useEffect, useState } from 'react';
import { fetchPoster, getCachedPoster, movieColor } from './poster';
import type { Movie } from './types';

const GENRE_EMOJI: Array<[RegExp, string]> = [
  [/мульт/, '🎈'], [/ужас/, '👻'], [/фантаст|космос/, '🚀'], [/военн/, '🎖️'], [/спорт/, '🏆'], [/мюзикл|музык/, '🎵'],
  [/детектив|триллер/, '🔎'], [/мелодрам/, '💘'], [/сказк|фэнтези/, '✨'], [/комеди/, '😂'], [/боевик/, '🔥'], [/приключ|вестерн/, '🚀'],
];

function genreEmoji(m: Movie): string {
  const g = m.genres.join(' ');
  return GENRE_EMOJI.find(([re]) => re.test(g))?.[1] ?? '🎥';
}

export function usePoster(m: Movie): { src: string | null; loading: boolean } {
  const cached = getCachedPoster(m);
  const [src, setSrc] = useState<string | null>(cached ?? null);
  const [loading, setLoading] = useState(cached === undefined);
  useEffect(() => {
    let alive = true;
    const c = getCachedPoster(m);
    if (c !== undefined) {
      setSrc(c || null);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchPoster(m).then((s) => {
      if (!alive) return;
      setSrc(s || null);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [m]);
  return { src, loading };
}

export function Poster({ movie, className = '', rounded = true }: { movie: Movie; className?: string; rounded?: boolean }) {
  const { src, loading } = usePoster(movie);
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const color = movieColor(movie);
  const showImg = src && !broken;
  return (
    <div className={`poster ${rounded ? 'poster--rounded' : ''} ${className}`} style={{ '--pc': color } as Style}>
      {(!showImg || !loaded) && (
        <div className={`poster__fallback ${loading ? 'skeleton' : ''}`} aria-hidden={!!showImg}>
          {!loading && (
            <>
              <Icon3D e={genreEmoji(movie)} size={40} className="poster__emoji" />
              <span className="poster__title">{movie.title}</span>
              <span className="poster__year">{movie.year}</span>
            </>
          )}
        </div>
      )}
      {showImg && (
        <img
          src={src}
          alt={`Постер: ${movie.title}`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`poster__img ${loaded ? 'poster__img--loaded' : ''}`}
          onLoad={() => setLoaded(true)}
          onError={() => setBroken(true)}
        />
      )}
    </div>
  );
}
