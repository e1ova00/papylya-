import { motion } from 'framer-motion';
import { Check, Play, Plus, RotateCcw, Undo2, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/store/app';
import { useGames } from '@/store/games';
import { Button, Chip, IconButton, Label, ProgressRing, Screen, SectionHeader, Segmented, spring } from '@/shared/ui';
import { celebrate } from '@/shared/lib/confetti';
import { sfx } from '@/shared/lib/sound';
import { vibrate } from '@/shared/lib/haptics';
import { shuffle, uid } from '@/shared/lib/random';
import { Instructions } from '../shared/Instructions';
import { Scoreboard } from '../shared/Scoreboard';
import { TopicPicker } from '../shared/TopicPicker';
import { useCountdown } from '../shared/useCountdown';
import { buildDeck, TOPIC_BY_ID } from '../words';
import { HAT_ROUNDS, hatExplainer, makePairs, soloSides, type Side } from './logic';

type Phase = 'setup' | 'entry-pass' | 'entry' | 'round-intro' | 'pass' | 'play' | 'turn-end' | 'end';

const STEPS = [
  { emoji: '🎩', title: 'Слова в шляпе', text: 'Каждый вписывает несколько слов (или берём из тем). Все слова — в одну «шляпу».' },
  { emoji: '👫', title: 'Играем парами', text: 'Один объясняет напарнику, сколько успеет за время. Угаданное слово — очко паре. Можно играть и в общий зачёт.' },
  { emoji: '3️⃣', title: 'Три раунда', text: '1) объясняем словами, 2) показываем жестами, 3) объясняем одним словом. Слова те же самые!' },
  { emoji: '🔁', title: 'Раунд кончается со шляпой', text: 'Когда шляпа опустела — раунд окончен, слова возвращаются, начинается следующий.' },
];

export default function HatGame() {
  const profiles = useApp((s) => s.profiles);
  const addRecord = useGames((s) => s.addRecord);
  const [phase, setPhase] = useState<Phase>('setup');
  const [names, setNames] = useState<string[]>(() => {
    const p = profiles.map((x) => x.name).slice(0, 4);
    while (p.length < 4) p.push('');
    return p;
  });
  const [mode, setMode] = useState<'pairs' | 'solo'>('pairs');
  const [source, setSource] = useState<'auto' | 'manual'>('auto');
  const [perPlayer, setPerPlayer] = useState(5);
  const [topics, setTopics] = useState<string[]>(['general']);
  const [sec, setSec] = useState(45);

  const [sides, setSides] = useState<Side[]>([]);
  const [allWords, setAllWords] = useState<string[]>([]);
  const [hat, setHat] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [turn, setTurn] = useState(0);
  const [turnGuessed, setTurnGuessed] = useState<string[]>([]);
  const [entryIdx, setEntryIdx] = useState(0);
  const [entryWords, setEntryWords] = useState<string[]>([]);
  const [draft, setDraft] = useState('');

  const players = names.map((n, i) => n.trim() || `Игрок ${i + 1}`);
  const ex = sides.length ? hatExplainer(sides, turn) : { side: 0, explainer: '', guessers: '' };

  const { left, reset } = useCountdown(sec, phase === 'play', () => setPhase('turn-end'));

  const begin = (words: string[]) => {
    const s = mode === 'pairs' ? makePairs(players) : soloSides(players);
    setSides(s);
    setAllWords(words);
    setHat(shuffle(words));
    setRound(0);
    setTurn(0);
    setPhase('round-intro');
  };

  const start = () => {
    if (source === 'auto') begin(buildDeck(topics).slice(0, players.length * perPlayer));
    else {
      setEntryIdx(0);
      setEntryWords([]);
      setPhase('entry-pass');
    }
  };

  const guessed = () => {
    const w = hat[0];
    const rest = hat.slice(1);
    setTurnGuessed((g) => [...g, w]);
    setSides((s) => s.map((x, i) => (i === ex.side ? { ...x, score: x.score + 1 } : x)));
    setHat(rest);
    sfx.success();
    vibrate(25);
    if (!rest.length) {
      sfx.fanfare();
      setPhase('turn-end');
    }
  };

  const skip = () => {
    if (hat.length < 2) return;
    setHat([...hat.slice(1), hat[0]]);
    sfx.tap();
  };

  const afterTurn = () => {
    setTurnGuessed([]);
    if (!hat.length) {
      if (round + 1 >= HAT_ROUNDS.length) {
        setPhase('end');
        celebrate(4000);
        const max = Math.max(...sides.map((s) => s.score));
        const w = sides.filter((s) => s.score === max);
        addRecord({ id: uid('g'), game: 'hat', at: Date.now(), topic: source === 'auto' ? topics.map((t) => TOPIC_BY_ID[t]?.title).join(', ') : 'свои слова', sides, winner: w.length === 1 ? w[0].name : null });
        return;
      }
      setRound(round + 1);
      setHat(shuffle(allWords));
      setTurn(turn + 1);
      setPhase('round-intro');
      return;
    }
    setTurn(turn + 1);
    setPhase('pass');
  };

  const r = HAT_ROUNDS[round];

  return (
    <Instructions gameId="hat" title="Шляпа" glow="#FF8A3D" steps={STEPS}>
      {phase === 'setup' && (
        <Screen back="/games" title="Шляпа" subtitle="Три раунда: словами, жестами и одним словом" glow="#FF8A3D" noTabbar>
          <section className="section section--first">
            <SectionHeader title="Игроки" subtitle={mode === 'pairs' ? 'Пары составятся по порядку: 1+2, 3+4…' : 'Каждый сам за себя'} />
            <div className="stack">
              {names.map((n, i) => (
                <div key={i} className="row">
                  <span className="hat-num">{mode === 'pairs' ? Math.floor(i / 2) + 1 : i + 1}</span>
                  <input className="input flex-1" value={n} maxLength={16} placeholder={`Игрок ${i + 1}`} onChange={(e) => setNames((a) => a.map((x, j) => (j === i ? e.target.value : x)))} />
                  {names.length > 2 && <IconButton label="Убрать" icon={<X size={18} />} onClick={() => setNames((a) => a.filter((_, j) => j !== i))} />}
                </div>
              ))}
            </div>
            {names.length < 16 && (
              <div className="mt-3">
                <Chip onClick={() => setNames((a) => [...a, ''])}>
                  <Plus size={16} /> Добавить игрока
                </Chip>
              </div>
            )}
          </section>
          <section className="section">
            <SectionHeader title="Режим" />
            <Segmented id="hat-mode" value={mode} onChange={setMode} options={[{ value: 'pairs', label: 'Пары' }, { value: 'solo', label: 'Общий зачёт' }]} />
          </section>
          <section className="section">
            <SectionHeader title="Откуда слова" />
            <Segmented id="hat-src" value={source} onChange={setSource} options={[{ value: 'auto', label: 'Из тем' }, { value: 'manual', label: 'Впишем сами' }]} />
            <div className="mt-3">
              <Label>Слов на игрока</Label>
              <div className="mt-2">
                <Segmented id="hat-per" value={perPlayer} onChange={setPerPlayer} options={[3, 5, 7, 10].map((v) => ({ value: v, label: String(v) }))} />
              </div>
            </div>
            {source === 'auto' && (
              <div className="mt-4">
                <TopicPicker value={topics} onChange={setTopics} />
              </div>
            )}
          </section>
          <section className="section">
            <SectionHeader title="Время хода" />
            <Segmented id="hat-sec" value={sec} onChange={setSec} options={[30, 45, 60].map((v) => ({ value: v, label: `${v} с` }))} />
          </section>
          <div className="section">
            <Button size="lg" block onClick={start}>
              {source === 'manual' ? 'Вписывать слова' : 'Начать'}
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'entry-pass' && (
        <main className="screen screen--no-tabbar pass-screen">
          <div className="screen-glow" style={{ '--glow': '#FF8A3D' } as Style} aria-hidden />
          <motion.div className="pass-screen__inner" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <span className="pass-screen__emoji">🎩</span>
            <Label>
              {entryIdx + 1} из {players.length}
            </Label>
            <h1 className="t-display balance">Передай телефон: {players[entryIdx]}</h1>
            <p className="t-body c-2">Впиши {perPlayer} слов — никто не должен подсмотреть</p>
            <Button size="lg" block onClick={() => setPhase('entry')}>
              Я {players[entryIdx]}
            </Button>
          </motion.div>
        </main>
      )}

      {phase === 'entry' && (
        <EntryForm
          key={entryIdx}
          player={players[entryIdx]}
          count={perPlayer}
          draft={draft}
          setDraft={setDraft}
          onDone={(words) => {
            const all = [...entryWords, ...words];
            setEntryWords(all);
            if (entryIdx + 1 < players.length) {
              setEntryIdx(entryIdx + 1);
              setPhase('entry-pass');
            } else begin([...new Set(all)]);
          }}
        />
      )}

      {phase === 'round-intro' && (
        <Screen title={r.title} subtitle={r.text} glow="#FF8A3D" noTabbar>
          <motion.div className="win-badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring}>
            {r.emoji}
          </motion.div>
          <p className="t-body c-2 center">В шляпе {allWords.length} слов</p>
          <Scoreboard rows={sides.map((s) => ({ name: s.name, score: s.score, color: '#FF8A3D' }))} />
          <Button size="lg" block className="mt-5" onClick={() => setPhase('pass')}>
            Поехали
          </Button>
        </Screen>
      )}

      {phase === 'pass' && (
        <main className="screen screen--no-tabbar pass-screen">
          <div className="screen-glow" style={{ '--glow': '#FF8A3D' } as Style} aria-hidden />
          <motion.div className="pass-screen__inner" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <span className="pass-screen__emoji">{r.emoji}</span>
            <Label>
              {r.title} · в шляпе {hat.length}
            </Label>
            <h1 className="t-display balance">Объясняет {ex.explainer}</h1>
            <p className="t-body c-2">Угадывает: {ex.guessers}</p>
            <Button
              size="lg"
              block
              icon={<Play size={20} />}
              onClick={() => {
                reset();
                setTurnGuessed([]);
                setPhase('play');
              }}
            >
              Старт — {sec} секунд
            </Button>
          </motion.div>
        </main>
      )}

      {phase === 'play' && (
        <main className="screen screen--no-tabbar play-screen">
          <div className="screen-top">
            <span className="label">{r.title}</span>
            <span className="label">🎩 {hat.length}</span>
          </div>
          <div className="play-screen__timer">
            <ProgressRing progress={left / sec} size={132} stroke={10} color={left <= 10 ? 'var(--danger)' : '#FF8A3D'}>
              <span className="t-huge">{left}</span>
            </ProgressRing>
          </div>
          <motion.div key={hat[0]} className="word-card card card--lg glow-card word-card--static" style={{ '--glow': '#FF8A3D' } as Style} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <span className="word-card__word balance">{hat[0]}</span>
          </motion.div>
          <div className="play-buttons">
            <Button size="lg" variant="secondary" className="flex-1" icon={<Undo2 size={20} />} disabled={hat.length < 2} onClick={skip}>
              В шляпу
            </Button>
            <Button size="lg" variant="success" className="flex-1" icon={<Check size={22} />} onClick={guessed}>
              Угадано
            </Button>
          </div>
        </main>
      )}

      {phase === 'turn-end' && (
        <Screen title={hat.length ? 'Время вышло' : 'Шляпа пуста! 🎉'} subtitle={`${ex.explainer}: угадано ${turnGuessed.length}`} glow="#FF8A3D" noTabbar>
          {turnGuessed.length > 0 && (
            <div className="row row--wrap">
              {turnGuessed.map((w) => (
                <span key={w} className="badge badge--lg">
                  ✓ {w}
                </span>
              ))}
            </div>
          )}
          <div className="mt-5">
            <Scoreboard rows={sides.map((s) => ({ name: s.name, score: s.score, color: '#FF8A3D' }))} highlight={ex.side} />
          </div>
          <Button size="lg" block className="mt-5" onClick={afterTurn}>
            {hat.length ? 'Следующий ход' : round + 1 >= HAT_ROUNDS.length ? 'Итоги' : 'Следующий раунд'}
          </Button>
        </Screen>
      )}

      {phase === 'end' && (
        <Screen title="Итоги «Шляпы» 🎩" subtitle="Три раунда позади" glow="#FF8A3D" noTabbar>
          <Scoreboard rows={[...sides].sort((a, b) => b.score - a.score).map((s) => ({ name: s.name, score: s.score, color: '#FF8A3D' }))} />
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

function EntryForm({ player, count, onDone, draft, setDraft }: { player: string; count: number; onDone: (w: string[]) => void; draft: string; setDraft: (s: string) => void }) {
  const [words, setWords] = useState<string[]>([]);
  const add = () => {
    const w = draft.trim();
    if (!w || words.includes(w)) return;
    setWords([...words, w]);
    setDraft('');
  };
  return (
    <Screen title={`Слова от ${player}`} subtitle={`Осталось вписать: ${Math.max(0, count - words.length)}`} glow="#FF8A3D" noTabbar>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <input className="input flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Слово или выражение" autoFocus maxLength={40} />
        <IconButton label="Добавить" icon={<Plus size={20} />} type="submit" className="icon-btn--accent" />
      </form>
      <div className="row row--wrap mt-4">
        {words.map((w) => (
          <Chip key={w} small onRemove={() => setWords(words.filter((x) => x !== w))}>
            {w}
          </Chip>
        ))}
      </div>
      <Button size="lg" block className="mt-5" disabled={words.length < count} onClick={() => onDone(words)}>
        Готово, в шляпу!
      </Button>
    </Screen>
  );
}
