import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Heart, Search, Shuffle, Users } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdultAllowed, useApp, useProfileData } from '@/store/app';
import { Button, Chip, IconButton, Pressable, Screen, SectionHeader, Segmented, Slider, fadeUp, staggerParent } from '@/shared/ui';
import { Icon3D } from '@/shared/ui/Icon3D';
import { pick } from '@/shared/lib/random';
import { normalize } from '@/shared/lib/text';
import { contextMovieQuery } from '@/features/home/recommendations';
import { MOVIES } from './data';
import { MOODS, isEmptyQuery, rankMovies } from './ranking';
import { parseVibe } from './vibeParser';
import { useMovieFilters, activeFilterCount } from './filters';
import { AUDIENCES, ERAS, ORIGINS, SCALES, type AudienceKey } from './types';
import { MovieCardSmall } from './MovieCardSmall';

const CONTEXT_AUDIENCE: Record<string, AudienceKey> = { family: 'family', friends: 'friends', partner: 'partner', solo: 'solo' };
const EXAMPLES = ['хочу, чтобы ребёнок офигел', 'посмеяться с друзьями', 'поплакать вдвоём', 'советское на Новый год', 'взрыв мозга, но не страшно'];

/** Цвет света у каждой плитки настроения — как у ламп в референсе. */
export const MOOD_GLOW: Record<string, string> = {
  laugh: '#ffd27a', cry: '#9fb6ff', goose: '#ffb36b', kidwow: '#ff9ad5', light: '#d9f2e4', plaid: '#ffe3c2', romance: '#ff8fa3',
  scary: '#a6a6c8', brain: '#b9a3ff', wow: '#ff8a5c', drive: '#ff6b5c', inspire: '#ffe08a', nostalgia: '#c9a77d', newyear: '#8fe0b0',
};

export default function MoviesScreen() {
  const nav = useNavigate();
  const context = useApp((s) => s.context);
  const data = useProfileData();
  const adult = useAdultAllowed();
  const f = useMovieFilters();
  const [more, setMore] = useState(false);
  const [placeholder, setPlaceholder] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPlaceholder((p) => (p + 1) % EXAMPLES.length), 3500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!f.touched && !f.q.audience) f.setAudience(CONTEXT_AUDIENCE[context]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const titleHits = useMemo(() => {
    const t = normalize(f.text);
    if (t.length < 3) return [];
    return MOVIES.filter((m) => normalize(m.title).includes(t) || (m.orig && normalize(m.orig).includes(t))).slice(0, 6);
  }, [f.text]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!f.text.trim()) return;
    const r = parseVibe(f.text);
    if (!isEmptyQuery(r.query)) f.merge(r.query);
    (document.activeElement as HTMLElement | null)?.blur();
    nav('/movies/results');
  };

  const surprise = () => {
    const q = isEmptyQuery(f.q) ? contextMovieQuery(context) : f.q;
    const pool = rankMovies(MOVIES, q, { watched: data.watched, excludeAdult: !adult }).slice(0, 30);
    nav(`/movies/m/${pick(pool).movie.id}`);
  };

  const count = activeFilterCount(f.q);

  return (
    <Screen title="Фильмы" subtitle="Выбери настроение — подберём кино" className="screen--with-bar">
      <form className="search" onSubmit={submit} role="search">
        <Search size={20} className="search__icon" />
        <input
          className="input"
          value={f.text}
          onChange={(e) => f.setText(e.target.value)}
          placeholder={`«${EXAMPLES[placeholder]}»`}
          enterKeyHint="search"
          aria-label="Опиши словами, что хочешь посмотреть"
        />
        <span className="search__action">{f.text ? <IconButton label="Подобрать по описанию" icon={<ArrowRight size={20} />} type="submit" className="icon-btn--accent" /> : null}</span>
      </form>

      <AnimatePresence>
        {titleHits.length > 0 && (
          <motion.div className="title-hits" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <span className="label">Нашлось по названию</span>
            <div className="hscroll mt-2">
              {titleHits.map((m) => (
                <MovieCardSmall key={m.id} movie={m} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="quick-row">
        <Pressable className="quick-btn" onClick={surprise}>
          <span className="quick-btn__icon">
            <Shuffle size={20} />
          </span>
          Удиви меня
        </Pressable>
        <Pressable className="quick-btn" onClick={() => nav('/movies/together')}>
          <span className="quick-btn__icon">
            <Users size={20} />
          </span>
          Вместе
        </Pressable>
        <Pressable className="quick-btn" onClick={() => nav('/movies/list/favorites')}>
          <span className="quick-btn__icon">
            <Heart size={20} />
          </span>
          Избранное
        </Pressable>
        <Pressable className="quick-btn" onClick={() => nav('/movies/list/watched')}>
          <span className="quick-btn__icon">
            <Check size={20} />
          </span>
          Смотрели
        </Pressable>
      </div>

      <section className="section">
        <SectionHeader title="Настроение" subtitle="Можно выбрать несколько" />
        <motion.div className="mood-tiles" variants={staggerParent} initial="hidden" animate="show">
          {MOODS.map((m) => {
            const on = f.moods.includes(m.id);
            return (
              <motion.div key={m.id} variants={fadeUp}>
                <Pressable className={`glow-tile mood-tile ${on ? '' : 'glow-tile--off'}`} style={{ '--glow': MOOD_GLOW[m.id] } as Style} onClick={() => f.toggleMood(m.id)} aria-pressed={on}>
                  {on && (
                    <span className="tile-check">
                      <Check size={14} />
                    </span>
                  )}
                  <Icon3D e={m.emoji} size={52} />
                  <span className="mood-tile__label">{m.label}</span>
                </Pressable>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <section className="section">
        <SectionHeader title="С кем смотрим" />
        <div className="hscroll pill-scroll">
          {AUDIENCES.map((a) => (
            <Chip key={a.key} active={f.q.audience === a.key} color="#ffffff" onClick={() => f.setAudience(f.q.audience === a.key ? null : a.key)}>
              {a.label}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader title="Сколько есть времени" />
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
        <button type="button" className="fine-toggle" onClick={() => setMore((v) => !v)} aria-expanded={more}>
          <span className="flex-1">
            <span className="t-h2">Ещё фильтры</span>
            <span className="t-small c-3 fine-toggle__sub">Эпоха, советское или зарубежное, точная настройка</span>
          </span>
          <motion.span animate={{ rotate: more ? 180 : 0 }}>
            <ChevronDown size={20} />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {more && (
            <motion.div className="fine-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div className="fine-card">
                <div className="row row--wrap">
                  {ERAS.map((e) => (
                    <Chip key={e.id} active={f.q.eras.includes(e.id)} color="#ffffff" onClick={() => f.toggleEra(e.id)}>
                      {e.label}
                    </Chip>
                  ))}
                </div>
                <div className="row row--wrap">
                  {ORIGINS.map((o) => (
                    <Chip key={o.id} active={f.q.origins.includes(o.id)} color="#ffffff" onClick={() => f.toggleOrigin(o.id)}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
                <div className="card fine-sliders">
                  {SCALES.map((s) => {
                    const v = f.q.scales[s.key];
                    return (
                      <Slider
                        key={s.key}
                        label={s.label}
                        hint={v === undefined ? 'неважно' : `${v} из 5`}
                        value={v ?? 0}
                        color="var(--text)"
                        onChange={(nv) => f.setScale(s.key, nv)}
                      />
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="action-bar glass">
        <Button variant="secondary" className="action-bar__side" disabled={!count} onClick={() => f.reset()}>
          {count ? `Сбросить · ${count}` : 'Фильтры'}
        </Button>
        <Button size="lg" className="flex-1" onClick={() => nav('/movies/results')}>
          Показать фильмы
        </Button>
      </div>
    </Screen>
  );
}
