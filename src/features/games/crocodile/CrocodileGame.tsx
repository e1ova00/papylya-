import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Play, Plus, RotateCcw, SkipForward, X } from 'lucide-react';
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
import { useCountdown } from '../shared/useCountdown';
import { CROC } from '../words';

type Level = 'easy' | 'medium' | 'hard';
type Phase = 'setup' | 'pass' | 'show' | 'who' | 'score' | 'end';

const STEPS = [
  { emoji: '🤐', title: 'Ни слова!', text: 'Показывающий видит слово и изображает его жестами и мимикой. Говорить, издавать звуки и показывать буквы нельзя.' },
  { emoji: '🙋', title: 'Кто первый назвал', text: 'Кто первым назвал слово — получает очко. Показывающий тоже получает очко: значит, показал понятно.' },
  { emoji: '⏱️', title: 'Есть минута', text: 'На каждое слово — время по таймеру. Не угадали — слово сгорает, ход переходит дальше.' },
  { emoji: '🧒', title: 'Сложность на выбор', text: 'Лёгкие слова — для детей, средние — для всех, сложные — для профи пантомимы.' },
];

const LEVEL_LABEL: Record<Level, string> = { easy: 'Лёгкие', medium: 'Средние', hard: 'Сложные' };

export default function CrocodileGame() {
  const profiles = useApp((s) => s.profiles);
  const addRecord = useGames((s) => s.addRecord);
  const [phase, setPhase] = useState<Phase>('setup');
  const [names, setNames] = useState<string[]>(() => {
    const p = profiles.map((x) => x.name).slice(0, 4);
    while (p.length < 3) p.push('');
    return p;
  });
  const [level, setLevel] = useState<Level>('medium');
  const [sec, setSec] = useState(60);
  const [rounds, setRounds] = useState(2);
  const [scores, setScores] = useState<number[]>([]);
  const [turn, setTurn] = useState(0);
  const [deck, setDeck] = useState<string[]>([]);
  const [pos, setPos] = useState(0);
  const [hidden, setHidden] = useState(false);

  const players = names.map((n, i) => n.trim() || `Игрок ${i + 1}`);
  const shower = turn % players.length;
  const totalTurns = players.length * rounds;
  const { left, reset } = useCountdown(sec, phase === 'show', () => {
    setPhase('score');
    setPos((p) => p + 1);
  });

  const start = () => {
    setScores(players.map(() => 0));
    setDeck(shuffle(CROC[level]));
    setPos(0);
    setTurn(0);
    setPhase('pass');
  };

  const nextTurn = () => {
    if (turn + 1 >= totalTurns) {
      setPhase('end');
      celebrate(3500);
      sfx.fanfare();
      const max = Math.max(...scores);
      const w = players.filter((_, i) => scores[i] === max);
      addRecord({
        id: uid('g'),
        game: 'crocodile',
        at: Date.now(),
        topic: LEVEL_LABEL[level],
        sides: players.map((p, i) => ({ name: p, members: [p], score: scores[i] })),
        winner: w.length === 1 ? w[0] : null,
      });
    } else {
      setTurn(turn + 1);
      setPhase('pass');
    }
  };

  const guessedBy = (i: number | null) => {
    if (i !== null) {
      setScores((s) => s.map((v, j) => (j === i || j === shower ? v + 1 : v)));
      sfx.success();
      vibrate([30, 40, 30]);
    }
    setPos((p) => p + 1);
    setPhase('score');
  };

  return (
    <Instructions gameId="crocodile" title="Крокодил" glow="#3DDC97" steps={STEPS}>
      {phase === 'setup' && (
        <Screen back="/games" title="Крокодил" subtitle="Покажи слово жестами — без единого звука" glow="#3DDC97" noTabbar>
          <section className="section section--first">
            <SectionHeader title="Игроки" subtitle="Показывают по очереди" />
            <div className="stack">
              {names.map((n, i) => (
                <div key={i} className="row">
                  <input className="input flex-1" value={n} maxLength={16} placeholder={`Игрок ${i + 1}`} onChange={(e) => setNames((a) => a.map((x, j) => (j === i ? e.target.value : x)))} />
                  {names.length > 2 && <IconButton label="Убрать" icon={<X size={18} />} onClick={() => setNames((a) => a.filter((_, j) => j !== i))} />}
                </div>
              ))}
            </div>
            {names.length < 12 && (
              <div className="mt-3">
                <Chip onClick={() => setNames((a) => [...a, ''])}>
                  <Plus size={16} /> Добавить игрока
                </Chip>
              </div>
            )}
          </section>
          <section className="section">
            <SectionHeader title="Сложность слов" />
            <Segmented id="croc-level" value={level} onChange={setLevel} options={(['easy', 'medium', 'hard'] as Level[]).map((l) => ({ value: l, label: LEVEL_LABEL[l] }))} />
            <p className="t-small c-3 mt-2">{level === 'easy' ? 'Животные, предметы, действия — для детей' : level === 'medium' ? 'Профессии, ситуации, сказочные герои' : 'Абстракции, поговорки, памятники и чувства'}</p>
          </section>
          <section className="section">
            <SectionHeader title="Время и круги" />
            <Segmented id="croc-sec" value={sec} onChange={setSec} options={[45, 60, 90].map((v) => ({ value: v, label: `${v} с` }))} />
            <div className="mt-3">
              <Segmented id="croc-rounds" value={rounds} onChange={setRounds} options={[1, 2, 3, 5].map((v) => ({ value: v, label: `${v} ${v === 1 ? 'круг' : v < 5 ? 'круга' : 'кругов'}` }))} />
            </div>
          </section>
          <div className="section">
            <Button size="lg" block onClick={start}>
              Начать
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'pass' && (
        <main className="screen screen--no-tabbar pass-screen">
          <div className="screen-glow" style={{ '--glow': '#3DDC97' } as Style} aria-hidden />
          <motion.div className="pass-screen__inner" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <span className="pass-screen__emoji">🐊</span>
            <Label>
              Ход {turn + 1} из {totalTurns}
            </Label>
            <h1 className="t-display balance">Показывает {players[shower]}</h1>
            <p className="t-body c-2">Возьми телефон так, чтобы остальные не видели экран</p>
            <Button
              size="lg"
              block
              icon={<Play size={20} />}
              onClick={() => {
                reset();
                setHidden(false);
                setPhase('show');
              }}
            >
              Показать слово
            </Button>
          </motion.div>
        </main>
      )}

      {phase === 'show' && (
        <main className="screen screen--no-tabbar play-screen">
          <div className="screen-top">
            <IconButton label={hidden ? 'Показать слово' : 'Спрятать слово'} icon={hidden ? <Eye size={22} /> : <EyeOff size={22} />} onClick={() => setHidden((h) => !h)} />
            <span className="label">{players[shower]} показывает</span>
          </div>
          <div className="play-screen__timer">
            <ProgressRing progress={left / sec} size={132} stroke={10} color={left <= 10 ? 'var(--danger)' : '#3DDC97'}>
              <span className="t-huge">{left}</span>
            </ProgressRing>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={pos + String(hidden)} className="word-card card card--lg glow-card word-card--static" style={{ '--glow': '#3DDC97' } as Style} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="word-card__word balance">{hidden ? '🙈' : deck[pos % deck.length]}</span>
            </motion.div>
          </AnimatePresence>
          <div className="play-buttons">
            <Button size="lg" variant="secondary" className="flex-1" icon={<SkipForward size={20} />} onClick={() => setPos((p) => p + 1)}>
              Другое
            </Button>
            <Button size="lg" variant="success" className="flex-1" onClick={() => setPhase('who')}>
              Угадали!
            </Button>
          </div>
        </main>
      )}

      {phase === 'who' && (
        <Screen title="Кто угадал?" subtitle={`Слово: «${deck[pos % deck.length]}»`} glow="#3DDC97" noTabbar>
          <div className="stack">
            {players.map((p, i) =>
              i === shower ? null : (
                <Button key={i} size="lg" block variant="outline" color="#3DDC97" onClick={() => guessedBy(i)}>
                  {p}
                </Button>
              ),
            )}
            <Button variant="ghost" block onClick={() => guessedBy(null)}>
              Никто — слово сгорело
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'score' && (
        <Screen title="Счёт" subtitle={turn + 1 >= totalTurns ? 'Это был последний ход' : `Дальше показывает ${players[(turn + 1) % players.length]}`} glow="#3DDC97" noTabbar>
          <Scoreboard rows={players.map((p, i) => ({ name: p, score: scores[i] ?? 0, color: '#3DDC97' }))} highlight={shower} />
          <Button size="lg" block className="mt-5" onClick={nextTurn}>
            {turn + 1 >= totalTurns ? 'Итоги' : 'Следующий ход'}
          </Button>
        </Screen>
      )}

      {phase === 'end' && (
        <Screen title="Итоги 🐊" subtitle="Лучшие мимы этого вечера" glow="#3DDC97" noTabbar>
          <Scoreboard rows={players.map((p, i) => ({ name: p, score: scores[i] ?? 0, color: '#3DDC97' })).sort((a, b) => b.score - a.score)} />
          <div className="stack mt-5">
            <Button size="lg" block icon={<RotateCcw size={20} />} onClick={start}>
              Ещё партию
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
