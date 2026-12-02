import { motion } from 'framer-motion';
import { Check, ExternalLink, Heart, Share2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAdultAllowed, useApp, useProfileData, toggleInList } from '@/store/app';
import { Bars, Button, EmptyState, IconButton, Label, SectionHeader, showToast, spring } from '@/shared/ui';
import { shareText } from '@/shared/lib/share';
import { vibrate } from '@/shared/lib/haptics';
import { sfx } from '@/shared/lib/sound';
import { MOVIES, MOVIE_BY_ID, formatDuration } from './data';
import { Poster, usePoster } from './Poster';
import { averageColor, movieColor } from './poster';
import { AUDIENCES, SCALES } from './types';
import { MOVIE_TAGS } from './tags';
import { rankMovies, type VibeQuery } from './ranking';
import { MovieCardSmall } from './MovieCardSmall';
import { Icon3D } from '@/shared/ui/Icon3D';

const AUD_3D: Record<string, string> = { kids: '🎈', family: '🏡', partner: '💞', friends: '🍻', solo: '🛋️', parents: '☕' };

export default function MovieDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const movie = MOVIE_BY_ID[id];
  const data = useProfileData();
  const updateData = useApp((s) => s.updateData);
  const adult = useAdultAllowed();
  const { src } = usePoster(movie ?? MOVIES[0]);
  const [color, setColor] = useState(movie ? movieColor(movie) : 'var(--glow-movies)');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (movie) setColor(movieColor(movie));
  }, [id, movie]);

  useEffect(() => {
    if (!src) return;
    let alive = true;
    averageColor(src).then((c) => alive && c && setColor(c));
    return () => {
      alive = false;
    };
  }, [src]);

  useEffect(() => {
    if (movie) updateData((d) => ({ ...d, history: [{ kind: 'movie' as const, id: movie.id, at: Date.now() }, ...d.history].slice(0, 100) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const similar = useMemo(() => {
    if (!movie) return [];
    const q: VibeQuery = { scales: { ...movie.scales }, tags: movie.tags.slice(0, 4), audience: null, maxMin: null, eras: [], origins: [] };
    return rankMovies(MOVIES, q, { excludeIds: [movie.id], excludeAdult: !adult, watched: data.watched }).slice(0, 10);
  }, [movie, adult, data.watched]);

  if (!movie) {
    return (
      <main className="screen screen--no-tabbar">
        <EmptyState emoji="🎞️" title="Фильм не найден" action={<Button onClick={() => nav('/movies')}>К фильмам</Button>} glow="movies" />
      </main>
    );
  }

  const fav = data.favMovies.includes(movie.id);
  const watched = data.watched.includes(movie.id);
  const searchUrl = `https://www.kinopoisk.ru/index.php?kp_query=${encodeURIComponent(`${movie.title} ${movie.year}`)}`;

  return (
    <motion.main className="detail" style={{ '--spot': color } as Style} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="detail__spot" aria-hidden>
        <div className="detail__rays" />
      </div>
      <div className="detail__top">
        <IconButton
          glass
          active={fav}
          label={fav ? 'Убрать из избранного' : 'В избранное'}
          icon={<Heart size={22} fill={fav ? 'currentColor' : 'none'} />}
          onClick={() => {
            updateData((d) => ({ ...d, favMovies: toggleInList(d.favMovies, movie.id) }));
            if (!fav) {
              sfx.pop();
              vibrate(15);
            }
          }}
        />
        <h1 className="detail__title balance">{movie.title}</h1>
        <IconButton glass label="Закрыть" icon={<X size={22} />} onClick={() => (window.history.length > 1 ? nav(-1) : nav('/movies'))} />
      </div>
      <div className="detail__stats">
        <span>
          <b>{movie.year}</b>год
        </span>
        <span>
          <b>{formatDuration(movie.min).replace(' мин', 'м').replace(' ч', 'ч')}</b>длительность
        </span>
        <span>
          <b>{movie.age}</b>возраст
        </span>
        <span>
          <b>{movie.scales.funny}/5</b>смех
        </span>
      </div>

      <motion.div className="detail__poster" initial={{ scale: 0.9, y: 16, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={spring}>
        <Poster movie={movie} />
      </motion.div>

      <div className="detail__body">
        <header className="detail__head">
          <p className="t-small c-2">
            {movie.orig ? `${movie.orig} · ` : ''}
            {movie.country} · {movie.genres.join(', ')}
          </p>
        </header>

        <p className="detail__vibe pretty">{movie.vibe}</p>

        <section className="section">
          <SectionHeader title="Эквалайзер вайба" subtitle="Что почувствуете во время просмотра" />
          <div className="card">
            <Bars color={color} items={SCALES.map((s) => ({ label: s.short, value: movie.scales[s.key] }))} />
          </div>
        </section>

        <section className="section">
          <SectionHeader title="С кем смотреть" />
          <div className="hscroll">
            {AUDIENCES.map((a) => {
              const v = movie.aud[a.key];
              return (
                <div key={a.key} className={`aud-tile ${v >= 4 ? 'aud-tile--hot' : v <= 1 ? 'aud-tile--cold' : ''}`}>
                  <Icon3D e={AUD_3D[a.key]} size={40} />
                  <span className="t-small">{a.label}</span>
                  <span className="aud-dots" aria-label={`${v} из 5`}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <i key={i} className={i <= v ? 'on' : ''} />
                    ))}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {movie.tags.length > 0 && (
          <section className="section">
            <SectionHeader title="Ощущения" />
            <div className="row row--wrap">
              {movie.tags.map((t) => (
                <span key={t} className="badge badge--lg">
                  {MOVIE_TAGS[t] ?? t}
                </span>
              ))}
            </div>
          </section>
        )}

        <section className="section">
          <SectionHeader title="Похожие по вайбу" />
          <div className="hscroll">
            {similar.map((r) => (
              <MovieCardSmall key={r.movie.id} movie={r.movie} />
            ))}
          </div>
        </section>

        <Button
          variant="secondary"
          block
          className="mt-5"
          icon={<Share2 size={18} />}
          onClick={async () => {
            const r = await shareText(`🎬 ${movie.title} (${movie.year})\n${movie.vibe}\n\nСоветует приложение «Папуля»`);
            if (r === 'copied') showToast('Скопировано');
          }}
        >
          Поделиться
        </Button>
        <a className="detail__link" href={searchUrl} target="_blank" rel="noreferrer noopener">
          <Label>Где посмотреть</Label>
          <span className="row t-small">
            Найти на Кинопоиске <ExternalLink size={16} />
          </span>
        </a>
      </div>

      <div className="float-panel glass">
        <span className="float-panel__info">{formatDuration(movie.min)}</span>
        <Button
          size="lg"
          className="flex-1"
          variant={watched ? 'success' : 'primary'}
          icon={<Check size={20} />}
          onClick={() => {
            updateData((d) => ({ ...d, watched: toggleInList(d.watched, movie.id) }));
            if (!watched) {
              sfx.success();
              vibrate(20);
              showToast('Отмечено как просмотренное — в подборках будет ниже');
            }
          }}
        >
          {watched ? 'Уже смотрели' : 'Смотрели'}
        </Button>
      </div>
    </motion.main>
  );
}
