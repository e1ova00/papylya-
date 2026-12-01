import { useParams, useNavigate } from 'react-router-dom';
import { useProfileData } from '@/store/app';
import { Button, EmptyState, Screen } from '@/shared/ui';
import { MOVIE_BY_ID } from './data';
import { MovieCardSmall } from './MovieCardSmall';

export default function MovieList() {
  const { kind = 'favorites' } = useParams();
  const nav = useNavigate();
  const data = useProfileData();
  const ids = kind === 'watched' ? data.watched : data.favMovies;
  const movies = ids.map((id) => MOVIE_BY_ID[id]).filter(Boolean);
  const fav = kind !== 'watched';
  return (
    <Screen back title={fav ? 'Избранное' : 'Уже смотрели'} subtitle={fav ? 'Фильмы, которые хочется посмотреть' : 'В подборках они опускаются ниже'} glow={fav ? '#FF5A5F' : '#3DDC97'}>
      {movies.length === 0 ? (
        <EmptyState
          emoji={fav ? '💖' : '🎞️'}
          glow={fav ? '#FF5A5F' : '#3DDC97'}
          title={fav ? 'Пока пусто' : 'Ещё ничего не отмечено'}
          hint={fav ? 'Нажмите ❤️ на карточке фильма — и он появится здесь' : 'Отмечайте просмотренное на карточке фильма — подборки станут точнее'}
          action={<Button onClick={() => nav('/movies')}>Подобрать фильм</Button>}
        />
      ) : (
        <div className="movie-grid">
          {movies.map((m) => (
            <MovieCardSmall key={m.id} movie={m} wide />
          ))}
        </div>
      )}
    </Screen>
  );
}
