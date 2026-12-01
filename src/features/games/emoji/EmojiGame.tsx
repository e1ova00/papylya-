import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Lightbulb, Plus, RotateCcw, Users, User, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '@/store/app';
import { useGames } from '@/store/games';
import emojiData from '@/data/emoji.json';
import { Button, Chip, IconButton, Label, Screen, SectionHeader, Segmented, spring } from '@/shared/ui';
import { celebrate } from '@/shared/lib/confetti';
import { sfx } from '@/shared/lib/sound';
import { vibrate } from '@/shared/lib/haptics';
import { shuffle, uid } from '@/shared/lib/random';
import { Instructions } from '../shared/Instructions';
import { Scoreboard } from '../shared/Scoreboard';

interface Riddle {
  e: string;
  a: string;
  d: number;
  o: 'foreign' | 'soviet' | 'russian';
}

const RIDDLES = emojiData as Riddle[];
const ORIGIN_LABEL = { foreign: 'Зарубежный', soviet: 'Советский', russian: 'Российский' };

const STEPS = [
  { emoji: '🎬', title: 'Фильм зашифрован', text: 'Набор эмодзи описывает известный фильм или мультфильм. 🦁👑 → «Король Лев».' },
  { emoji: '🙋', title: 'В компании', text: 'Ведущий показывает экран всем. Кто первым назвал фильм — получает 2 очка. Ведущий отмечает, кто угадал.' },
  { emoji: '🧩', title: 'Соло', text: 'Играешь один: выбираешь ответ из четырёх вариантов. 10 загадок за партию.' },
  { emoji: '💡', title: 'Подсказка за штраф', text: 'Подсказка показывает происхождение и первую букву, но угаданный ответ принесёт уже 1 очко вместо 2.' },
];

type Phase = 'setup' | 'play' | 'end';

function hintText(r: Riddle) {
  const words = r.a.replace(/[«»]/g, '').split(' ').length;
  return `${ORIGIN_LABEL[r.o]} · начинается на «${r.a.replace(/[«»]/g, '')[0]}» · ${words} ${words === 1 ? 'слово' : words < 5 ? 'слова' : 'слов'}`;
}

export default function EmojiGame() {
  const profiles = useApp((s) => s.profiles);
  const addRecord = useGames((s) => s.addRecord);
  const [mode, setMode] = useState<'solo' | 'party'>('party');
  const [level, setLevel] = useState<0 | 1 | 2 | 3>(0);
  const [origin, setOrigin] = useState<'all' | Riddle['o']>('all');
  const [names, setNames] = useState<string[]>(() => {
    const p = profiles.map((x) => x.name).slice(0, 4);
    while (p.length < 2) p.push('');
    return p;
  });
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Riddle[]>([]);
  const [i, setI] = useState(0);
  const [hint, setHint] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [scores, setScores] = useState<number[]>([]);
  const [picked, setPicked] = useState<string | null>(null);

  const players = mode === 'solo' ? ['Я'] : names.map((n, k) => n.trim() || `Игрок ${k + 1}`);
  const total = mode === 'solo' ? 10 : 15;
  const r = deck[i];

  const options = useMemo(() => {
    if (!r) return [];
    const same = RIDDLES.filter((x) => x.a !== r.a && x.o === r.o);
    const other = RIDDLES.filter((x) => x.a !== r.a);
    const wrong = shuffle(same.length >= 3 ? same : other).slice(0, 3).map((x) => x.a);
    return shuffle([r.a, ...wrong]);
  }, [r]);

  const start = () => {
    const pool = RIDDLES.filter((x) => (level === 0 || x.d === level) && (origin === 'all' || x.o === origin));
    setDeck(shuffle(pool.length >= total ? pool : RIDDLES).slice(0, total));
    setI(0);
    setHint(false);
    setReveal(false);
    setPicked(null);
    setScores(players.map(() => 0));
    setPhase('play');
  };

  const next = () => {
    if (i + 1 >= deck.length) {
      setPhase('end');
      celebrate(3000);
      sfx.fanfare();
      if (mode === 'party') {
        const max = Math.max(...scores);
        const w = players.filter((_, k) => scores[k] === max);
        addRecord({ id: uid('g'), game: 'emoji', at: Date.now(), topic: 'Эмодзи', sides: players.map((p, k) => ({ name: p, members: [p], score: scores[k] })), winner: w.length === 1 ? w[0] : null });
      }
      return;
    }
    setI(i + 1);
    setHint(false);
    setReveal(false);
    setPicked(null);
  };

  const award = (k: number) => {
    setScores((s) => s.map((v, j) => (j === k ? v + (hint ? 1 : 2) : v)));
    sfx.success();
    vibrate([30, 40, 30]);
    next();
  };

  const pickSolo = (a: string) => {
    if (picked) return;
    setPicked(a);
    if (a === r.a) {
      setScores((s) => [s[0] + (hint ? 1 : 2)]);
      sfx.success();
      vibrate(30);
    } else {
      sfx.fail();
      vibrate([20, 30, 20]);
    }
  };

  return (
    <Instructions gameId="emoji" title="Угадай фильм по эмодзи" glow="#FFD36B" steps={STEPS}>
      {phase === 'setup' && (
        <Screen back="/games" title="Эмодзи-кино" subtitle={`${RIDDLES.length} загадок: советские, российские и зарубежные фильмы`} glow="#FFD36B" noTabbar>
          <section className="section section--first">
            <SectionHeader title="Режим" />
            <Segmented
              id="emoji-mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'party', label: <span className="row gap-1"><Users size={16} /> Компания</span> },
                { value: 'solo', label: <span className="row gap-1"><User size={16} /> Соло</span> },
              ]}
            />
          </section>
          {mode === 'party' && (
            <section className="section">
              <SectionHeader title="Игроки" subtitle="Ведущий отмечает, кто угадал первым" />
              <div className="stack">
                {names.map((n, k) => (
                  <div key={k} className="row">
                    <input className="input flex-1" value={n} maxLength={16} placeholder={`Игрок ${k + 1}`} onChange={(e) => setNames((a) => a.map((x, j) => (j === k ? e.target.value : x)))} />
                    {names.length > 2 && <IconButton label="Убрать" icon={<X size={18} />} onClick={() => setNames((a) => a.filter((_, j) => j !== k))} />}
                  </div>
                ))}
              </div>
              {names.length < 12 && (
                <div className="mt-3">
                  <Chip onClick={() => setNames((a) => [...a, ''])}>
                    <Plus size={16} /> Добавить
                  </Chip>
                </div>
              )}
            </section>
          )}
          <section className="section">
            <SectionHeader title="Сложность" />
            <Segmented id="emoji-level" value={level} onChange={setLevel} options={[{ value: 0, label: 'Все' }, { value: 1, label: 'Лёгкие' }, { value: 2, label: 'Средние' }, { value: 3, label: 'Сложные' }]} />
            <div className="row row--wrap mt-3">
              {(['all', 'soviet', 'russian', 'foreign'] as const).map((o) => (
                <Chip key={o} active={origin === o} color="#FFD36B" onClick={() => setOrigin(o)}>
                  {o === 'all' ? 'Любые' : ORIGIN_LABEL[o]}
                </Chip>
              ))}
            </div>
          </section>
          <div className="section">
            <Button size="lg" block onClick={start}>
              Играть
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'play' && r && (
        <main className="screen screen--no-tabbar play-screen">
          <div className="screen-top">
            <IconButton label="Выйти" icon={<X size={22} />} onClick={() => setPhase('setup')} />
            <span className="label">
              {i + 1} / {deck.length} · {'★'.repeat(r.d)}
            </span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={i} className="card card--lg glow-card emoji-card" style={{ '--glow': '#FFD36B' } as Style} initial={{ scale: 0.8, opacity: 0, rotate: -4 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={spring}>
              <span className="emoji-card__emoji">{r.e}</span>
              {hint && <span className="t-small c-2">{hintText(r)}</span>}
              {(reveal || picked) && <span className="t-h1 balance">{r.a}</span>}
            </motion.div>
          </AnimatePresence>

          {mode === 'solo' ? (
            <div className="stack mt-5">
              {options.map((o) => (
                <Button
                  key={o}
                  size="lg"
                  block
                  variant={picked ? (o === r.a ? 'success' : o === picked ? 'danger' : 'secondary') : 'secondary'}
                  onClick={() => pickSolo(o)}
                >
                  {o}
                </Button>
              ))}
              {!picked && !hint && (
                <Button variant="ghost" block icon={<Lightbulb size={18} />} onClick={() => setHint(true)}>
                  Подсказка (−1 очко)
                </Button>
              )}
              {picked && (
                <Button size="lg" block onClick={next}>
                  {i + 1 >= deck.length ? 'Итоги' : 'Дальше'}
                </Button>
              )}
              <p className="t-small c-3 center">Очки: {scores[0] ?? 0}</p>
            </div>
          ) : (
            <div className="stack mt-5">
              <Label>Кто угадал первым?</Label>
              <div className="grid-2">
                {players.map((p, k) => (
                  <Button key={k} size="lg" variant="outline" color="#FFD36B" onClick={() => award(k)}>
                    {p} · {scores[k] ?? 0}
                  </Button>
                ))}
              </div>
              <div className="row">
                {!hint && (
                  <Button variant="secondary" className="flex-1" icon={<Lightbulb size={18} />} onClick={() => setHint(true)}>
                    Подсказка
                  </Button>
                )}
                <Button variant="secondary" className="flex-1" icon={<Eye size={18} />} onClick={() => setReveal(true)}>
                  Ответ
                </Button>
              </div>
              <Button variant="ghost" block onClick={next}>
                Никто — следующая
              </Button>
            </div>
          )}
        </main>
      )}

      {phase === 'end' && (
        <Screen title={mode === 'solo' ? `Твой счёт: ${scores[0]} из ${deck.length * 2}` : 'Итоги 🎬'} subtitle={mode === 'solo' ? (scores[0] >= deck.length * 1.5 ? 'Настоящий киноман!' : scores[0] >= deck.length ? 'Неплохо! Ещё партию?' : 'Пора устроить киномарафон 🍿') : 'Главные киноманы вечера'} glow="#FFD36B" noTabbar>
          {mode === 'party' && <Scoreboard rows={players.map((p, k) => ({ name: p, score: scores[k] ?? 0, color: '#FFD36B' })).sort((a, b) => b.score - a.score)} />}
          <div className="stack mt-5">
            <Button size="lg" block icon={<RotateCcw size={20} />} onClick={start}>
              Ещё раз
            </Button>
            <Button variant="ghost" block onClick={() => setPhase('setup')}>
              Настройки
            </Button>
          </div>
        </Screen>
      )}
    </Instructions>
  );
}
