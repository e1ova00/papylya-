import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Heart, Plus, RotateCcw, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdultAllowed, useApp } from '@/store/app';
import { Button, Chip, EmptyState, IconButton, Label, Screen, SectionHeader, spring } from '@/shared/ui';
import { celebrate } from '@/shared/lib/confetti';
import { vibrate } from '@/shared/lib/haptics';
import { sfx } from '@/shared/lib/sound';
import { shuffle } from '@/shared/lib/random';
import { contextMovieQuery } from '@/features/home/recommendations';
import { Wheel } from '@/features/wheel/Wheel';
import { MOVIES, formatDuration } from './data';
import { MOODS, queryFromMoods, rankMovies, isEmptyQuery } from './ranking';
import { Poster } from './Poster';
import { MovieCardSmall } from './MovieCardSmall';
import type { Movie } from './types';

type Phase = 'setup' | 'pass' | 'swipe' | 'result';

export default function Together() {
  const nav = useNavigate();
  const profiles = useApp((s) => s.profiles);
  const context = useApp((s) => s.context);
  const adult = useAdultAllowed();
  const [names, setNames] = useState<string[]>(() => (profiles.length >= 2 ? profiles.slice(0, 2).map((p) => p.name) : ['', '']));
  const [moods, setMoods] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Movie[]>([]);
  const [player, setPlayer] = useState(0);
  const [card, setCard] = useState(0);
  const [votes, setVotes] = useState<Record<string, number[]>>({});

  const players = names.map((n, i) => n.trim() || `Игрок ${i + 1}`);

  const start = () => {
    const q = moods.length ? queryFromMoods(moods) : contextMovieQuery(context);
    if (isEmptyQuery(q)) q.scales = { cozy: 3 };
    const top = rankMovies(MOVIES, q, { excludeAdult: !adult }).slice(0, 36).map((r) => r.movie);
    setDeck(shuffle(top).slice(0, 16));
    setVotes({});
    setPlayer(0);
    setCard(0);
    setPhase('pass');
  };

  const vote = (yes: boolean) => {
    const m = deck[card];
    setVotes((v) => ({ ...v, [m.id]: [...(v[m.id] ?? []), yes ? 1 : 0] }));
    vibrate(yes ? 18 : 8);
    if (yes) sfx.pop();
    if (card + 1 < deck.length) setCard(card + 1);
    else if (player + 1 < players.length) {
      setPlayer(player + 1);
      setCard(0);
      setPhase('pass');
    } else {
      setPhase('result');
    }
  };

  if (phase === 'setup') {
    return (
      <Screen back title="Выбираем вместе" subtitle="Телефон по кругу: каждый свайпает фильмы, а приложение находит совпадения" glow="toasts">
        <section className="section section--first">
          <SectionHeader title="Кто участвует?" subtitle="От 2 до 6 человек" />
          <div className="stack">
            {names.map((n, i) => (
              <div key={i} className="row">
                <input
                  className="input flex-1"
                  value={n}
                  maxLength={16}
                  placeholder={`Игрок ${i + 1}`}
                  onChange={(e) => setNames((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
                />
                {names.length > 2 && <IconButton label="Убрать игрока" icon={<X size={18} />} onClick={() => setNames((arr) => arr.filter((_, j) => j !== i))} />}
              </div>
            ))}
          </div>
          <div className="row row--wrap mt-3">
            {names.length < 6 && (
              <Chip onClick={() => setNames((a) => [...a, ''])}>
                <Plus size={16} /> Добавить
              </Chip>
            )}
            {profiles
              .filter((p) => !names.includes(p.name))
              .slice(0, 6)
              .map((p) => (
                <Chip
                  key={p.id}
                  onClick={() =>
                    setNames((a) => {
                      const empty = a.findIndex((x) => !x.trim());
                      if (empty >= 0) return a.map((x, j) => (j === empty ? p.name : x));
                      return a.length < 6 ? [...a, p.name] : a;
                    })
                  }
                >
                  {p.emoji} {p.name}
                </Chip>
              ))}
          </div>
        </section>
        <section className="section">
          <SectionHeader title="Настроение (необязательно)" subtitle="Иначе возьмём подборку под вашу компанию" />
          <div className="row row--wrap">
            {MOODS.slice(0, 10).map((m) => (
              <Chip key={m.id} active={moods.includes(m.id)} color="var(--glow-toasts)" onClick={() => setMoods((a) => (a.includes(m.id) ? a.filter((x) => x !== m.id) : [...a, m.id]))}>
                {m.emoji} {m.label}
              </Chip>
            ))}
          </div>
        </section>
        <div className="section">
          <Button size="lg" block icon={<Users size={20} />} onClick={start}>
            Начать — 16 фильмов
          </Button>
        </div>
      </Screen>
    );
  }

  if (phase === 'pass') {
    return (
      <main className="screen screen--no-tabbar pass-screen">
        <div className="screen-glow" style={{ '--glow': 'var(--glow-toasts)' } as Style} aria-hidden />
        <motion.div className="pass-screen__inner" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
          <span className="pass-screen__emoji">📱</span>
          <Label>Не подглядывать!</Label>
          <h1 className="t-display balance">Передай телефон: ход {players[player]}</h1>
          <p className="t-body c-2">Вправо — хочу посмотреть, влево — нет. Можно кнопками.</p>
          <Button size="lg" block onClick={() => setPhase('swipe')}>
            Я {players[player]}, поехали
          </Button>
        </motion.div>
      </main>
    );
  }

  if (phase === 'swipe') {
    const m = deck[card];
    return (
      <main className="screen screen--no-tabbar swipe-screen">
        <div className="screen-top">
          <IconButton label="Выйти" icon={<X size={22} />} onClick={() => setPhase('setup')} />
          <span className="label">
            {players[player]} · {card + 1} / {deck.length}
          </span>
        </div>
        <div className="swipe-progress">
          <motion.div className="swipe-progress__bar" animate={{ width: `${(card / deck.length) * 100}%` }} />
        </div>
        <div className="swipe-stack">
          <AnimatePresence>
            {deck.slice(card, card + 2).reverse().map((mv) => (
              <SwipeCard key={mv.id + player} movie={mv} top={mv.id === m.id} onVote={vote} />
            ))}
          </AnimatePresence>
        </div>
        <div className="swipe-buttons">
          <IconButton size="lg" label="Не хочу" icon={<X size={28} />} className="swipe-btn swipe-btn--no" onClick={() => vote(false)} />
          <IconButton size="lg" label="Хочу" icon={<Heart size={28} />} className="swipe-btn swipe-btn--yes" onClick={() => vote(true)} />
        </div>
      </main>
    );
  }

  return <Result deck={deck} votes={votes} players={players} onRestart={() => setPhase('setup')} onExit={() => nav('/movies')} />;
}

function SwipeCard({ movie, top, onVote }: { movie: Movie; top: boolean; onVote: (yes: boolean) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-14, 14]);
  const yesOpacity = useTransform(x, [20, 120], [0, 1]);
  const noOpacity = useTransform(x, [-120, -20], [1, 0]);
  const [exitX, setExitX] = useState(0);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110 || info.velocity.x > 600) {
      setExitX(500);
      onVote(true);
    } else if (info.offset.x < -110 || info.velocity.x < -600) {
      setExitX(-500);
      onVote(false);
    }
  };

  return (
    <motion.div
      className="swipe-card card"
      style={{ x, rotate, zIndex: top ? 2 : 1 }}
      drag={top ? 'x' : false}
      dragSnapToOrigin
      onDragEnd={onDragEnd}
      initial={{ scale: top ? 1 : 0.94, y: top ? 0 : 12, opacity: 1 }}
      animate={{ scale: top ? 1 : 0.94, y: top ? 0 : 12 }}
      exit={{ x: exitX || 400, opacity: 0, transition: { duration: 0.25 } }}
      transition={spring}
    >
      <div className="swipe-card__poster">
        <Poster movie={movie} rounded={false} />
        <motion.span className="swipe-stamp swipe-stamp--yes" style={{ opacity: yesOpacity }}>
          ХОЧУ
        </motion.span>
        <motion.span className="swipe-stamp swipe-stamp--no" style={{ opacity: noOpacity }}>
          НЕТ
        </motion.span>
      </div>
      <div className="swipe-card__info">
        <h2 className="t-h2">{movie.title}</h2>
        <span className="t-small c-3">
          {movie.year} · {formatDuration(movie.min)} · {movie.age}
        </span>
        <p className="t-small c-2 clamp-3">{movie.vibe}</p>
      </div>
    </motion.div>
  );
}

function Result({ deck, votes, players, onRestart, onExit }: { deck: Movie[]; votes: Record<string, number[]>; players: string[]; onRestart: () => void; onExit: () => void }) {
  const n = players.length;
  const scored = useMemo(
    () =>
      deck
        .map((m) => ({ m, yes: (votes[m.id] ?? []).reduce((a, b) => a + b, 0) }))
        .sort((a, b) => b.yes - a.yes),
    [deck, votes],
  );
  const full = scored.filter((s) => s.yes === n).map((s) => s.m);
  const almost = scored.filter((s) => s.yes < n && s.yes > n / 2).map((s) => s.m);
  const best = scored.slice(0, Math.min(6, scored.length)).filter((s) => s.yes > 0);
  const [wheel, setWheel] = useState(false);
  const [spinSignal, setSpinSignal] = useState(0);
  const [winner, setWinner] = useState<Movie | null>(null);
  const hasFull = full.length > 0;

  useEffect(() => {
    if (!hasFull) return;
    const t = setTimeout(() => {
      celebrate(3000);
      sfx.fanfare();
      vibrate([40, 60, 40]);
    }, 300);
    return () => clearTimeout(t);
  }, [hasFull]);

  if (wheel) {
    const items = (best.length >= 2 ? best.map((s) => s.m) : scored.slice(0, 6).map((s) => s.m)).map((m) => ({ label: m.title, emoji: '🎬' }));
    const pool = best.length >= 2 ? best.map((s) => s.m) : scored.slice(0, 6).map((s) => s.m);
    return (
      <Screen title="Крутим колесо" subtitle="Среди самых популярных вариантов" glow="wheel" noTabbar>
        <div className="wheel-wrap">
          <Wheel
            items={items}
            spinSignal={spinSignal}
            onSpinStart={() => setWinner(null)}
            onResult={(i) => {
              setWinner(pool[i]);
              celebrate(2500);
              sfx.fanfare();
            }}
          />
        </div>
        {winner ? (
          <div className="stack mt-5">
            <Label>Смотрим!</Label>
            <MovieCardSmall movie={winner} wide />
          </div>
        ) : (
          <Button size="lg" block className="mt-5" onClick={() => setSpinSignal((s) => s + 1)}>
            Крутить!
          </Button>
        )}
        <Button variant="ghost" block className="mt-3" onClick={onRestart}>
          Начать заново
        </Button>
      </Screen>
    );
  }

  return (
    <Screen title={full.length ? 'Совпадение! 🎉' : 'Совпадений нет 🙈'} subtitle={full.length ? 'Эти фильмы хотят посмотреть все' : 'Вкусы у вас — как у кота и собаки. Но выход есть!'} glow={full.length ? 'toasts' : 'jokes'} noTabbar>
      {full.length > 0 ? (
        <div className="movie-grid">
          {full.map((m) => (
            <MovieCardSmall key={m.id} movie={m} wide />
          ))}
        </div>
      ) : (
        <EmptyState
          emoji="🤷"
          glow="jokes"
          title="Никто ни с кем не согласен"
          hint="Это нормально: даже в лучших семьях пульт делят годами. Доверимся судьбе?"
        />
      )}
      {almost.length > 0 && (
        <section className="section">
          <SectionHeader title="Почти совпадения" subtitle="Хочет большинство" />
          <div className="hscroll">
            {almost.map((m) => (
              <MovieCardSmall key={m.id} movie={m} />
            ))}
          </div>
        </section>
      )}
      <div className="section stack">
        <Button size="lg" block variant={full.length ? 'secondary' : 'primary'} onClick={() => setWheel(true)}>
          🎡 Крутим колесо среди лучших
        </Button>
        <Button variant="ghost" block icon={<RotateCcw size={18} />} onClick={onRestart}>
          Ещё раз
        </Button>
        <Button variant="ghost" block onClick={onExit}>
          К фильмам
        </Button>
      </div>
    </Screen>
  );
}
