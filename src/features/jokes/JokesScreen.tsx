import { AnimatePresence, motion } from 'framer-motion';
import { Search, Shuffle, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp, useProfileData } from '@/store/app';
import { VOICES } from '@/shared/lib/speech';
import { Button, Chip, EmptyState, IconButton, Label, Screen, SectionHeader, Segmented } from '@/shared/ui';
import { pick } from '@/shared/lib/random';
import { JOKES, JOKE_BY_ID, JOKE_TOPICS, LENGTH_LABELS, LEVEL_LABELS, TOPIC_EMOJI, jokeOfDay, lengthOf, levelAllowed, levelFits, type JokeLength, type JokeLevel } from './data';
import { analyzeQuery, searchJokes } from './search';
import { JokeCard } from './JokeCard';

type Tab = 'feed' | 'search' | 'fav';

export default function JokesScreen() {
  const context = useApp((s) => s.context);
  const hideAdult = useApp((s) => s.settings.hideAdult);
  const voice = useApp((s) => s.settings.voice);
  const setSettings = useApp((s) => s.setSettings);
  const data = useProfileData();
  const updateData = useApp((s) => s.updateData);

  const maxLevel: JokeLevel = hideAdult || context === 'family' ? 'family' : 'adult';
  const [tab, setTab] = useState<Tab>('feed');
  const [topic, setTopic] = useState<string | null>(null);
  const [len, setLen] = useState<JokeLength | 'any'>('any');
  const [level, setLevel] = useState<JokeLevel>(maxLevel);
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [currentId, setCurrentId] = useState<string | null>(null);

  const effectiveLevel: JokeLevel = levelAllowed(level, maxLevel) ? level : maxLevel;

  const pool = useMemo(
    () => JOKES.filter((j) => levelFits(j, effectiveLevel) && (!topic || j.topic === topic) && (len === 'any' || lengthOf(j) === len)),
    [effectiveLevel, topic, len],
  );

  const today = useMemo(() => jokeOfDay(), []);

  const next = () => {
    const unseen = pool.filter((j) => !data.seenJokes.includes(j.id) && j.id !== currentId);
    const from = unseen.length ? unseen : pool.filter((j) => j.id !== currentId);
    if (!from.length) return;
    const j = pick(from);
    setCurrentId(j.id);
    updateData((d) => ({ ...d, seenJokes: [j.id, ...d.seenJokes.filter((x) => x !== j.id)].slice(0, 400) }));
  };

  const current = currentId ? JOKE_BY_ID[currentId] : null;
  const hints = useMemo(() => (submitted ? analyzeQuery(submitted) : null), [submitted]);
  const results = useMemo(() => (submitted ? searchJokes(submitted, pool).slice(0, 30) : []), [submitted, pool]);
  const favs = data.favJokes.map((id) => JOKE_BY_ID[id]).filter(Boolean);

  return (
    <Screen title="Анекдоты" subtitle="Русские, добрые и с озвучкой смешными голосами" glow="jokes">
      <JokeCard joke={today} label="☀️ Анекдот дня" large />

      <section className="section">
        <Label>Голос озвучки</Label>
        <div className="row row--wrap mt-2">
          {VOICES.map((v) => (
            <Chip key={v.id} active={voice === v.id} color="var(--glow-jokes)" onClick={() => setSettings({ voice: v.id })}>
              {v.emoji} {v.name}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <Segmented
          id="jokes-tab"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'feed', label: 'Случайный' },
            { value: 'search', label: 'Поиск' },
            { value: 'fav', label: `Избранное${favs.length ? ` · ${favs.length}` : ''}` },
          ]}
        />
      </section>

      {tab !== 'fav' && (
        <section className="section">
          <SectionHeader title="Фильтры" />
          <div className="hscroll topic-scroll">
            <Chip active={!topic} color="var(--glow-jokes)" onClick={() => setTopic(null)}>
              Все темы
            </Chip>
            {Object.entries(JOKE_TOPICS).map(([id, label]) => (
              <Chip key={id} active={topic === id} color="var(--glow-jokes)" onClick={() => setTopic(topic === id ? null : id)}>
                {TOPIC_EMOJI[id]} {label}
              </Chip>
            ))}
          </div>
          <div className="mt-3">
            <Segmented
              id="jokes-len"
              value={len}
              onChange={setLen}
              options={[
                { value: 'any', label: 'Любой' },
                { value: 'short', label: 'Короткий' },
                { value: 'medium', label: 'Средний' },
                { value: 'long', label: 'Длинный' },
              ]}
            />
          </div>
          <div className="mt-3">
            <Segmented
              id="jokes-level"
              value={effectiveLevel}
              onChange={setLevel}
              options={(['kids', 'family', 'adult'] as JokeLevel[])
                .filter((l) => levelAllowed(l, maxLevel))
                .map((l) => ({ value: l, label: LEVEL_LABELS[l] }))}
            />
          </div>
          {len === 'short' && <p className="t-small c-3 mt-2">{LENGTH_LABELS.short} — можно рассказать за столом</p>}
        </section>
      )}

      {tab === 'feed' && (
        <section className="section">
          <AnimatePresence mode="wait">
            {current ? (
              <JokeCard key={current.id} joke={current} />
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <EmptyState emoji="🎲" glow="jokes" title={`${pool.length} анекдотов ждут`} hint="Жми «Ещё один» — покажем случайный, которого ты ещё не видел" />
              </motion.div>
            )}
          </AnimatePresence>
          <Button size="lg" block className="mt-4" icon={<Shuffle size={20} />} onClick={next} disabled={!pool.length}>
            {current ? 'Ещё один' : 'Рассказать анекдот'}
          </Button>
        </section>
      )}

      {tab === 'search' && (
        <section className="section">
          <form
            className="search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(query);
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <Search size={20} className="search__icon" />
            <input
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="«как мужик пошёл на рыбалку, а жена…»"
              enterKeyHint="search"
              aria-label="Опиши, какой анекдот ищешь"
            />
            <span className="search__action">
              {query && <IconButton label="Очистить" icon={<X size={18} />} type="button" onClick={() => { setQuery(''); setSubmitted(''); }} />}
            </span>
          </form>
          {hints && (hints.topics.length > 0 || hints.tags.length > 0) && (
            <div className="row row--wrap mt-3">
              <span className="t-small c-3">Понял так:</span>
              {hints.topics.map((t) => (
                <span key={t} className="badge badge--lg">
                  {TOPIC_EMOJI[t]} {JOKE_TOPICS[t]}
                </span>
              ))}
            </div>
          )}
          <div className="stack mt-4">
            {submitted && results.length === 0 && <EmptyState emoji="🤔" glow="jokes" title="Ничего не нашлось" hint="Попробуйте другими словами: «про тёщу», «врач и пациент», «армия»" />}
            {!submitted && <EmptyState emoji="🔎" glow="jokes" title="Опишите своими словами" hint="Например: «про то, как Штирлиц что-то перепутал» или «студент на экзамене»" />}
            {results.map((r) => (
              <JokeCard key={r.joke.id} joke={r.joke} />
            ))}
          </div>
        </section>
      )}

      {tab === 'fav' && (
        <section className="section stack">
          {favs.length === 0 ? (
            <EmptyState emoji="💛" glow="jokes" title="Избранное пусто" hint="Нажмите ❤️ под анекдотом, чтобы не потерять лучшие" />
          ) : (
            favs.map((j) => <JokeCard key={j.id} joke={j} />)
          )}
        </section>
      )}
    </Screen>
  );
}
