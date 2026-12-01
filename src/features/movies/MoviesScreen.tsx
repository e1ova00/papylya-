import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Heart, RotateCcw, Search, Shuffle, SlidersHorizontal, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdultAllowed, useApp, useProfileData } from '@/store/app';
import { Button, Chip, EmptyState, GlowCard, IconButton, Label, Screen, SectionHeader, Segmented, Slider, fadeUp, staggerParent } from '@/shared/ui';
import { contextMovieQuery } from '@/features/home/recommendations';
import { MOVIES } from './data';
import { MOODS, isEmptyQuery, rankMovies } from './ranking';
import { parseVibe } from './vibeParser';
import { useMovieFilters } from './filters';
import { AUDIENCES, ERAS, ORIGINS, SCALES, type AudienceKey, type ScaleKey } from './types';
import { MOVIE_TAGS } from './tags';
import { MovieCardSmall } from './MovieCardSmall';
import { pick } from '@/shared/lib/random';
import { normalize } from '@/shared/lib/text';

const CONTEXT_AUDIENCE: Record<string, AudienceKey> = { family: 'family', friends: 'friends', partner: 'partner', solo: 'solo' };
const EXAMPLES = ['хочу, чтобы ребёнок офигел', 'посмеяться с друзьями под пиццу', 'поплакать вдвоём', 'советское доброе на новый год', 'взрыв мозга, но не страшно', 'что-нибудь короткое перед сном'];

export default function MoviesScreen() {
  const nav = useNavigate();
  const context = useApp((s) => s.context);
  const data = useProfileData();
  const adult = useAdultAllowed();
  const f = useMovieFilters();
  const [fine, setFine] = useState(false);
  const [limit, setLimit] = useState(18);
  const [placeholder, setPlaceholder] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPlaceholder((p) => (p + 1) % EXAMPLES.length), 3500);
    return () => clearInterval(t);
  }, []);

  // Если пользователь ещё ничего не трогал — «с кем смотрим» берём из контекста
  useEffect(() => {
    if (!f.touched && !f.q.audience) f.setAudience(CONTEXT_AUDIENCE[context]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const titleHits = useMemo(() => {
    const t = normalize(f.text);
    if (t.length < 3) return [];
    return MOVIES.filter((m) => normalize(m.title).includes(t) || (m.orig && normalize(m.orig).includes(t))).slice(0, 6);
  }, [f.text]);

  const ranked = useMemo(() => {
    const q = isEmptyQuery(f.q) ? contextMovieQuery(context) : f.q;
    return rankMovies(MOVIES, q, { watched: data.watched, favorites: data.favMovies, excludeAdult: !adult });
  }, [f.q, context, data.watched, data.favMovies, adult]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!f.text.trim()) return;
    const r = parseVibe(f.text);
    if (!isEmptyQuery(r.query)) f.merge(r.query);
    (document.activeElement as HTMLElement | null)?.blur();
    setLimit(18);
    setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const surprise = () => {
    const pool = ranked.slice(0, 30);
    const m = pick(pool).movie;
    nav(`/movies/m/${m.id}`);
  };

  const chips: Array<{ key: string; label: string; remove: () => void }> = [];
  for (const [k, v] of Object.entries(f.q.scales) as Array<[ScaleKey, number]>) {
    const s = SCALES.find((x) => x.key === k)!;
    chips.push({ key: 's-' + k, label: `${s.emoji} ${s.label} ${v >= 3 ? '↑' : '↓'}`, remove: () => f.setScale(k, null) });
  }
  if (f.q.audience) {
    const a = AUDIENCES.find((x) => x.key === f.q.audience)!;
    chips.push({ key: 'a', label: `${a.emoji} ${a.label}`, remove: () => f.setAudience(null) });
  }
  for (const t of f.q.tags) chips.push({ key: 't-' + t, label: `#${MOVIE_TAGS[t] ?? t}`, remove: () => f.removeTag(t) });
  if (f.q.maxMin) chips.push({ key: 'm', label: `⏱ до ${f.q.maxMin === 90 ? '1,5 ч' : '2 ч'}`, remove: () => f.setMaxMin(null) });
  for (const e of f.q.eras) chips.push({ key: 'e-' + e, label: ERAS.find((x) => x.id === e)!.label, remove: () => f.toggleEra(e) });
  for (const o of f.q.origins) chips.push({ key: 'o-' + o, label: ORIGINS.find((x) => x.id === o)!.label, remove: () => f.toggleOrigin(o) });

  return (
    <Screen title="Фильмы" subtitle="Подберём кино под настроение, а не под жанр" glow="movies">
      <form className="search" onSubmit={submit} role="search">
        <Search size={20} className="search__icon" />
        <input
          className="input"
          value={f.text}
          onChange={(e) => f.setText(e.target.value)}
          placeholder={`«${EXAMPLES[placeholder]}»`}
          enterKeyHint="search"
          aria-label="Опиши, что хочешь посмотреть"
        />
        <span className="search__action">
          {f.text ? (
            <IconButton label="Подобрать" icon={<ArrowRight size={20} />} type="submit" className="icon-btn--accent" />
          ) : null}
        </span>
      </form>

      <AnimatePresence>
        {titleHits.length > 0 && (
          <motion.div className="title-hits" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <Label>Нашлось по названию</Label>
            <div className="hscroll mt-2">
              {titleHits.map((m) => (
                <MovieCardSmall key={m.id} movie={m} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="quick-actions">
        <GlowCard glow="movies" className="quick-action" onClick={surprise}>
          <Shuffle size={22} />
          <span className="t-small">Удиви меня</span>
        </GlowCard>
        <GlowCard glow="toasts" className="quick-action" onClick={() => nav('/movies/together')}>
          <Users size={22} />
          <span className="t-small">Выбрать вместе</span>
        </GlowCard>
        <GlowCard glow="#FF5A5F" className="quick-action" onClick={() => nav('/movies/list/favorites')}>
          <Heart size={22} />
          <span className="t-small">Избранное{data.favMovies.length ? ` · ${data.favMovies.length}` : ''}</span>
        </GlowCard>
        <GlowCard glow="#3DDC97" className="quick-action" onClick={() => nav('/movies/list/watched')}>
          <Check size={22} />
          <span className="t-small">Смотрели{data.watched.length ? ` · ${data.watched.length}` : ''}</span>
        </GlowCard>
      </div>

      <section className="section">
        <SectionHeader title="Какое настроение?" subtitle="Можно выбрать несколько" />
        <motion.div className="mood-grid" variants={staggerParent} initial="hidden" animate="show">
          {MOODS.map((m) => (
            <motion.div key={m.id} variants={fadeUp}>
              <Chip active={f.moods.includes(m.id)} color="var(--glow-movies)" className="mood-chip" onClick={() => f.toggleMood(m.id)}>
                <span className="mood-chip__emoji" aria-hidden>
                  {m.emoji}
                </span>
                {m.label}
              </Chip>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="section">
        <SectionHeader title="С кем смотрим?" />
        <div className="row row--wrap">
          {AUDIENCES.map((a) => (
            <Chip key={a.key} active={f.q.audience === a.key} color="var(--glow-movies)" onClick={() => f.setAudience(f.q.audience === a.key ? null : a.key)}>
              {a.emoji} {a.label}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader title="Сколько есть времени?" />
        <Segmented
          id="duration"
          value={f.q.maxMin ?? 0}
          onChange={(v) => f.setMaxMin(v || null)}
          options={[
            { value: 0, label: 'Неважно' },
            { value: 90, label: 'До 1,5 ч' },
            { value: 120, label: 'До 2 ч' },
          ]}
        />
      </section>

      <section className="section">
        <SectionHeader title="Эпоха и происхождение" />
        <div className="row row--wrap">
          {ERAS.map((e) => (
            <Chip key={e.id} active={f.q.eras.includes(e.id)} color="var(--glow-movies)" onClick={() => f.toggleEra(e.id)}>
              {e.label}
            </Chip>
          ))}
        </div>
        <div className="row row--wrap mt-3">
          {ORIGINS.map((o) => (
            <Chip key={o.id} active={f.q.origins.includes(o.id)} color="var(--glow-movies)" onClick={() => f.toggleOrigin(o.id)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <button type="button" className="fine-toggle" onClick={() => setFine((v) => !v)} aria-expanded={fine}>
          <SlidersHorizontal size={20} />
          <span className="t-h2 flex-1">Тонкая настройка вайба</span>
          <motion.span animate={{ rotate: fine ? 180 : 0 }}>
            <ChevronDown size={20} />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {fine && (
            <motion.div className="fine-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div className="card fine-card">
                {SCALES.map((s) => {
                  const v = f.q.scales[s.key];
                  return (
                    <div key={s.key} className="fine-row">
                      <Slider
                        label={`${s.emoji} ${s.label}`}
                        hint={v === undefined ? 'неважно' : `${v} из 5`}
                        value={v ?? 0}
                        color="var(--glow-movies)"
                        onChange={(nv) => f.setScale(s.key, nv)}
                      />
                      {v !== undefined && <IconButton label={`Сбросить «${s.label}»`} icon={<X size={18} />} onClick={() => f.setScale(s.key, null)} />}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="section" id="results">
        <SectionHeader
          title={isEmptyQuery(f.q) ? 'Для начала — вот это' : 'Подходит лучше всего'}
          subtitle={isEmptyQuery(f.q) ? 'Выбери настроение — и подборка перестроится' : 'Отсортировано по похожести вайба'}
          action={
            !isEmptyQuery(f.q) ? (
              <Button variant="ghost" icon={<RotateCcw size={16} />} onClick={() => f.reset()}>
                Сброс
              </Button>
            ) : undefined
          }
        />
        {chips.length > 0 && (
          <div className="row row--wrap active-chips">
            {chips.map((c) => (
              <Chip key={c.key} small active color="var(--glow-movies)" onRemove={c.remove}>
                {c.label}
              </Chip>
            ))}
          </div>
        )}
        {ranked.length === 0 ? (
          <EmptyState emoji="🍿" title="Ничего не нашлось" hint="Попробуйте убрать пару фильтров" glow="movies" />
        ) : (
          <div className="movie-grid">
            {ranked.slice(0, limit).map((r) => (
              <MovieCardSmall key={r.movie.id} movie={r.movie} match={isEmptyQuery(f.q) ? undefined : r.match} wide />
            ))}
          </div>
        )}
        {limit < ranked.length && (
          <Button variant="secondary" block className="mt-5" onClick={() => setLimit((l) => l + 18)}>
            Показать ещё
          </Button>
        )}
      </section>
    </Screen>
  );
}
