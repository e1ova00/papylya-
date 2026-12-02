import { motion } from 'framer-motion';
import { CalendarDays, ChevronDown, ChevronRight, Music, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, useProfile, useProfileData, useAdultAllowed } from '@/store/app';
import { CONTEXTS } from '@/store/types';
import { playSong, stopSong, onSongState, isSongPlaying } from '@/shared/lib/song';
import { celebrate } from '@/shared/lib/confetti';
import { Pressable, SectionHeader, Sheet, fadeUp, staggerParent } from '@/shared/ui';
import { Icon3D } from '@/shared/ui/Icon3D';
import { MOVIES } from '@/features/movies/data';
import { rankMovies } from '@/features/movies/ranking';
import { MovieCardSmall } from '@/features/movies/MovieCardSmall';
import { JokeCard } from '@/features/jokes/JokeCard';
import { jokeOfDay } from '@/features/jokes/data';
import { ProfilePicker } from '@/features/onboarding/ProfilePicker';
import { ContextPicker } from '@/features/onboarding/ContextPicker';
import { CONTEXT_MOVIE_TITLE, HOME_LAYOUT, contextMovieQuery, gamesFor, scenariosFor, type HomeBlock } from './recommendations';

const todayLabel = () => {
  return new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
};

export function HomeScreen() {
  const nav = useNavigate();
  const context = useApp((s) => s.context);
  const setContext = useApp((s) => s.setContext);
  const selectProfile = useApp((s) => s.selectProfile);
  const profile = useProfile();
  const data = useProfileData();
  const adult = useAdultAllowed();
  const [playing, setPlaying] = useState(isSongPlaying());
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);

  useEffect(() => onSongState(setPlaying), []);

  const movies = useMemo(
    () => rankMovies(MOVIES, contextMovieQuery(context), { watched: data.watched, favorites: data.favMovies, excludeAdult: !adult }).slice(0, 12),
    [context, data.watched, data.favMovies, adult],
  );
  const joke = useMemo(() => jokeOfDay(), []);
  const scenarios = scenariosFor(context);
  const games = gamesFor(context);
  const ctx = CONTEXTS.find((c) => c.id === context)!;

  const more = (to: string) => (
    <button type="button" className="see-all" onClick={() => nav(to)}>
      Все <ChevronRight size={16} />
    </button>
  );

  const blocks: Record<HomeBlock, JSX.Element> = {
    scenarios: (
      <section className="section section--first" key="scenarios">
        <div className="hscroll">
          {scenarios.map((s) => (
            <Pressable key={s.id} className="scene-card" style={{ '--glow': s.glow } as Style} onClick={() => nav(s.route)}>
              <span className="scene-card__play">
                <Play size={14} fill="currentColor" />
              </span>
              <Icon3D e={s.emoji} size={76} className="scene-card__obj" />
              <span className="scene-card__texts">
                <span className="scene-card__title">{s.title}</span>
                <span className="scene-card__sub">{s.time}</span>
              </span>
            </Pressable>
          ))}
        </div>
      </section>
    ),
    jokeOfDay: (
      <section className="section" key="joke">
        <SectionHeader title="Анекдот дня" action={more('/jokes')} />
        <JokeCard joke={joke} label="Каждый день новый" />
      </section>
    ),
    movies: (
      <section className="section" key="movies">
        <SectionHeader title={CONTEXT_MOVIE_TITLE[context]} action={more('/movies')} />
        <div className="hscroll">
          {movies.map((r) => (
            <MovieCardSmall key={r.movie.id} movie={r.movie} />
          ))}
        </div>
      </section>
    ),
    games: (
      <section className="section" key="games">
        <SectionHeader title="Сыграем?" action={more('/games')} />
        <div className="grid-2">
          {games.map((g) => (
            <Pressable key={g.id} className="device-card" onClick={() => nav(g.route)}>
              <Icon3D e={g.emoji} size={64} />
              <span className="device-card__btn" aria-hidden>
                <Play size={16} fill="currentColor" />
              </span>
              <span className="device-card__texts">
                <span className="device-card__title">{g.title}</span>
                <span className="device-card__sub">
                  {g.minPlayers}–{g.maxPlayers} игроков · {g.minutes}
                </span>
              </span>
            </Pressable>
          ))}
        </div>
      </section>
    ),
    toast: (
      <section className="section" key="toast">
        <Pressable className="promo-tile" style={{ '--glow': 'var(--glow-toasts)' } as Style} onClick={() => nav('/toasts')}>
          <span className="stack-tight">
            <span className="promo-tile__title">Генератор тостов</span>
            <span className="promo-tile__sub">Пафос, кринж и тёща — настраиваются</span>
          </span>
          <Icon3D e="🥂" size={88} />
        </Pressable>
      </section>
    ),
    wheel: (
      <section className="section" key="wheel">
        <Pressable className="promo-tile" style={{ '--glow': 'var(--glow-wheel)' } as Style} onClick={() => nav('/wheel')}>
          <span className="stack-tight">
            <span className="promo-tile__title">Чем займёмся?</span>
            <span className="promo-tile__sub">Пусть решит колесо</span>
          </span>
          <Icon3D e="🎡" size={88} />
        </Pressable>
      </section>
    ),
  };

  return (
    <main className="screen screen--home">
      <motion.header className="home-hero" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <div className="home-hero__top">
          <h1 className="home-hero__title balance">Папуля, с&nbsp;днём рождения!</h1>
          <Pressable className="home-hero__avatar" onClick={() => setProfilesOpen(true)} aria-label={`Профиль: ${profile?.name ?? ''}. Сменить`}>
            <Icon3D e={profile?.emoji ?? '🎩'} size={30} />
          </Pressable>
        </div>
        <div className="home-hero__chips">
          <span className="hero-chip">
            <CalendarDays size={16} /> {todayLabel()}
          </span>
          <Pressable className="hero-chip" onClick={() => setContextOpen(true)} aria-label="С кем ты сегодня? Сменить">
            {ctx.with} <ChevronDown size={16} />
          </Pressable>
          <Pressable
            className="hero-chip"
            onClick={() => {
              if (playing) stopSong();
              else {
                playSong();
                celebrate(4000);
              }
            }}
          >
            {playing ? <Pause size={16} /> : <Music size={16} />} {playing ? 'Тише' : 'Спеть'}
          </Pressable>
        </div>
      </motion.header>

      <motion.div className="home-body" variants={staggerParent} initial="hidden" animate="show" key={context}>
        {HOME_LAYOUT[context].map((b) => (
          <motion.div key={b} variants={fadeUp}>
            {blocks[b]}
          </motion.div>
        ))}
      </motion.div>

      <Sheet open={profilesOpen} onClose={() => setProfilesOpen(false)} title="Кто сегодня?">
        <ProfilePicker
          onPick={(id) => {
            selectProfile(id);
            setProfilesOpen(false);
          }}
          onAdd={() => {
            setProfilesOpen(false);
            nav('/settings/profiles?new=1');
          }}
        />
      </Sheet>
      <Sheet open={contextOpen} onClose={() => setContextOpen(false)} title="С кем ты сегодня?">
        <ContextPicker
          value={context}
          onPick={(c) => {
            setContext(c);
            setContextOpen(false);
          }}
        />
      </Sheet>
    </main>
  );
}
