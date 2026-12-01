import { useNavigate } from 'react-router-dom';
import { Check, Heart } from 'lucide-react';
import { Pressable } from '@/shared/ui';
import { useProfileData } from '@/store/app';
import { Poster } from './Poster';
import { formatDuration } from './data';
import type { Movie } from './types';

export function MovieCardSmall({ movie, match, wide }: { movie: Movie; match?: number; wide?: boolean }) {
  const nav = useNavigate();
  const data = useProfileData();
  const fav = data.favMovies.includes(movie.id);
  const watched = data.watched.includes(movie.id);
  return (
    <Pressable className={`movie-card ${wide ? 'movie-card--wide' : ''}`} onClick={() => nav(`/movies/m/${movie.id}`)}>
      <div className="movie-card__poster">
        <Poster movie={movie} />
        {match !== undefined && <span className="movie-card__match">{match}%</span>}
        {(fav || watched) && (
          <span className="movie-card__flags">
            {fav && <Heart size={14} fill="currentColor" />}
            {watched && <Check size={14} />}
          </span>
        )}
      </div>
      <div className="movie-card__info">
        <span className="movie-card__title clamp-2">{movie.title}</span>
        <span className="t-small c-3 ellipsis">
          {movie.year} · {formatDuration(movie.min)}
        </span>
      </div>
    </Pressable>
  );
}
