import { motion } from 'framer-motion';
import { ChevronRight, Music, Pause, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, useProfile, useProfileData, useAdultAllowed } from '@/store/app';
import { CONTEXTS } from '@/store/types';
import { playSong, stopSong, onSongState, isSongPlaying } from '@/shared/lib/song';
import { celebrate } from '@/shared/lib/confetti';
import { Button, Chip, GlowCard, Label, Pressable, Screen, SectionHeader, Sheet, fadeUp, staggerParent } from '@/shared/ui';
import { MOVIES } from '@/features/movies/data';
import { rankMovies } from '@/features/movies/ranking';
import { MovieCardSmall } from '@/features/movies/MovieCardSmall';
import { JokeCard } from '@/features/jokes/JokeCard';
import { jokeOfDay } from '@/features/jokes/data';
import { ProfilePicker } from '@/features/onboarding/ProfilePicker';
import { CONTEXT_MOVIE_TITLE, HOME_LAYOUT, contextMovieQuery, gamesFor, scenariosFor, type HomeBlock } from './recommendations';
import { TAG_LABELS } from '@/features/games/meta';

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

  useEffect(() => onSongState(setPlaying), []);

  const movies = useMemo(
    () => rankMovies(MOVIES, contextMovieQuery(context), { watched: data.watched, favorites: data.favMovies, excludeAdult: !adult }).slice(0, 12),
    [context, data.watched, data.favMovies, adult],
  );
  const joke = useMemo(() => jokeOfDay(), []);
  const scenarios = scenariosFor(context);
  const games = gamesFor(context);

  const blocks: Record<HomeBlock, JSX.Element> = {
    scenarios: (
      <section className="section" key="scenarios">
        <div className="hscroll">
          {scenarios.map((s) => (
            <GlowCard key={s.id} glow={s.glow} className="scenario-card" bottom onClick={() => nav(s.route)}>
              <span className="scenario-card__emoji">{s.emoji}</span>
              <span className="scenario-card__texts">
                <span className="t-h2">{s.title}</span>
                <span className="label">{s.time}</span>
              </span>
            </GlowCard>
          ))}
        </div>
      </section>
    ),
    jokeOfDay: (
      <section className="section" key="joke">
        <SectionHeader
          title="Анекдот дня"
          subtitle="Каждый день новый"
          action={
            <Button variant="ghost" onClick={() => nav('/jokes')}>
              Ещё <ChevronRight size={18} />
            </Button>
          }
        />
        <JokeCard joke={joke} label="🦫 Анекдот дня" />
      </section>
    ),
    movies: (
      <section className="section" key="movies">
        <SectionHeader
          title={CONTEXT_MOVIE_TITLE[context]}
          subtitle="Подобрано под вашу компанию"
          action={
            <Button variant="ghost" onClick={() => nav('/movies')}>
              Все <ChevronRight size={18} />
            </Button>
          }
        />
        <div className="hscroll">
          {movies.map((r) => (
            <MovieCardSmall key={r.movie.id} movie={r.movie} />
          ))}
        </div>
      </section>
    ),
    games: (
      <section className="section" key="games">
        <SectionHeader
          title="Сыграем?"
          subtitle="Игры для этой компании — сверху"
          action={
            <Button variant="ghost" onClick={() => nav('/games')}>
              Все <ChevronRight size={18} />
            </Button>
          }
        />
        <div className="grid-2">
          {games.map((g) => (
            <GlowCard key={g.id} glow={g.glow} className="game-tile" onClick={() => nav(g.route)}>
              <span className="game-tile__emoji">{g.emoji}</span>
              <span className="t-h2">{g.title}</span>
              <span className="label">{g.tags.filter((t) => adult || t !== 'adult').slice(0, 2).map((t) => TAG_LABELS[t]).join(' · ')}</span>
            </GlowCard>
          ))}
        </div>
      </section>
    ),
    toast: (
      <section className="section" key="toast">
        <GlowCard glow="toasts" large className="promo-card" onClick={() => nav('/toasts')}>
          <Label>Генератор тостов</Label>
          <span className="t-h1">Скажи тост, после которого все попадают со стульев 🥂</span>
          <span className="t-small c-2">Уровень пафоса, кринжа и упоминание тёщи — настраиваются</span>
        </GlowCard>
      </section>
    ),
    wheel: (
      <section className="section" key="wheel">
        <GlowCard glow="wheel" large className="promo-card promo-card--row" onClick={() => nav('/wheel')}>
          <span className="promo-card__emoji">🎡</span>
          <span className="stack-tight">
            <Label>Не можете решить?</Label>
            <span className="t-h2">Колесо «Чем займёмся вечером?»</span>
          </span>
          <Shuffle size={22} className="c-2" />
        </GlowCard>
      </section>
    ),
  };

  return (
    <Screen>
      <div className="screen-glow" style={{ '--glow': 'var(--glow-party-2)' } as Style} aria-hidden />
      <div className="home-top">
        <Pressable className="home-profile" onClick={() => setProfilesOpen(true)} aria-label="Сменить профиль">
          <span className="avatar" style={{ '--c': profile?.color } as Style}>
            {profile?.emoji}
          </span>
          <span className="t-small">{profile?.name}</span>
        </Pressable>
        <Button
          variant="secondary"
          icon={playing ? <Pause size={18} /> : <Music size={18} />}
          onClick={() => {
            if (playing) stopSong();
            else {
              playSong();
              celebrate(4000);
            }
          }}
        >
          {playing ? 'Тише' : 'Спеть ещё раз'}
        </Button>
      </div>

      <motion.header className="hero" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="label hero__label">✦ Сегодня праздник ✦</span>
        <h1 className="hero-title balance">Папуля, с&nbsp;днём рождения!</h1>
        <p className="hero__sub">(Папуля — Иванов Алексей Николаевич)</p>
      </motion.header>

      <div className="context-row" role="radiogroup" aria-label="С кем ты сегодня">
        {CONTEXTS.map((c) => (
          <Chip key={c.id} glass active={context === c.id} color="var(--glow-party-2)" onClick={() => setContext(c.id)}>
            <span aria-hidden>{c.emoji}</span> {c.with}
          </Chip>
        ))}
      </div>

      <motion.div variants={staggerParent} initial="hidden" animate="show" key={context}>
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
    </Screen>
  );
}
