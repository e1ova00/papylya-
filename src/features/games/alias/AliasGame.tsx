import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { Check, ChevronsDown, ChevronsUp, Pause, Play, RotateCcw, Trophy, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGames } from '@/store/games';
import { useAdultAllowed } from '@/store/app';
import { Button, IconButton, Label, ProgressRing, Screen, SectionHeader, Segmented, Toggle, spring } from '@/shared/ui';
import { celebrate } from '@/shared/lib/confetti';
import { vibrate } from '@/shared/lib/haptics';
import { sfx } from '@/shared/lib/sound';
import { uid } from '@/shared/lib/random';
import { Instructions } from '../shared/Instructions';
import { TeamsEditor, defaultTeams, parseMembers, type TeamDraft } from '../shared/Teams';
import { TopicPicker } from '../shared/TopicPicker';
import { Scoreboard } from '../shared/Scoreboard';
import { useCountdown } from '../shared/useCountdown';
import { TOPIC_BY_ID, buildDeck } from '../words';
import { applyRound, explainerFor, findWinner, type AliasTeam, type LastWord, type RoundWord } from './logic';

type Phase = 'setup' | 'ready' | 'play' | 'last' | 'review' | 'score' | 'win';

const STEPS = [
  { emoji: '👥', title: 'Делимся на команды', text: 'Две команды или больше. Внутри команды игроки по очереди объясняют слова, остальные угадывают.' },
  { emoji: '🗣️', title: 'Объясняй, не называя', text: 'Нельзя говорить само слово и однокоренные, показывать жестами и переводить на другой язык. Синонимы, ассоциации и «звучит как…» — можно.' },
  { emoji: '⬆️', title: 'Угадали — свайп вверх', text: 'Угадали — +1 очко. Пропуск (свайп вниз) — −1, если штраф включён. Можно жать кнопки.' },
  { emoji: '⏰', title: 'Последнее слово — общее', text: 'Когда время вышло, последнее слово может отгадать любая команда — очко получит она.' },
  { emoji: '🏆', title: 'Кто первым наберёт очки', text: 'Побеждает команда, первой набравшая нужное число очков после полного круга.' },
];

export default function AliasGame() {
  const nav = useNavigate();
  const addRecord = useGames((s) => s.addRecord);
  const adultAllowed = useAdultAllowed();

  const [phase, setPhase] = useState<Phase>('setup');
  const [drafts, setDrafts] = useState<TeamDraft[]>(defaultTeams(2));
  const [topics, setTopics] = useState<string[]>(['general']);
  const [roundSec, setRoundSec] = useState(60);
  const [target, setTarget] = useState(30);
  const [skipPenalty, setSkipPenalty] = useState(true);

  const [teams, setTeams] = useState<AliasTeam[]>([]);
  const [deck, setDeck] = useState<string[]>([]);
  const [pos, setPos] = useState(0);
  const [round, setRound] = useState(0);
  const [words, setWords] = useState<RoundWord[]>([]);
  const [last, setLast] = useState<LastWord | null>(null);
  const [paused, setPaused] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const stats = useRef<Record<string, { explained: number; skipped: number }>>({});

  const safeTopics = topics.filter((t) => adultAllowed || !TOPIC_BY_ID[t]?.adult);
  const { left, reset } = useCountdown(roundSec, phase === 'play' && !paused, () => setPhase('last'));

  const current = useMemo(() => (teams.length ? explainerFor(teams, round) : { team: 0, player: null }), [teams, round]);
  const word = deck[pos % Math.max(1, deck.length)];

  const start = () => {
    const t = drafts.map((d) => ({ name: d.name.trim() || 'Команда', color: d.color, members: parseMembers(d.members), score: 0 }));
    setTeams(t);
    setDeck(buildDeck(safeTopics.length ? safeTopics : ['general']));
    setPos(0);
    setRound(0);
    setWinner(null);
    stats.current = {};
    setPhase('ready');
  };

  const mark = (result: 'guessed' | 'skipped') => {
    setWords((w) => [...w, { word, result }]);
    setPos((p) => p + 1);
    if (result === 'guessed') {
      sfx.success();
      vibrate(25);
    } else {
      sfx.fail();
      vibrate(10);
    }
  };

  const finishRound = () => {
    const next = applyRound(teams, current.team, words, last, skipPenalty);
    if (current.player) {
      const s = (stats.current[current.player] ??= { explained: 0, skipped: 0 });
      s.explained += words.filter((w) => w.result === 'guessed').length;
      s.skipped += words.filter((w) => w.result === 'skipped').length;
    }
    setTeams(next);
    const played = round + 1;
    const w = findWinner(next, target, played);
    setRound(played);
    if (w !== null) {
      setWinner(w);
      setPhase('win');
      setTimeout(() => {
        celebrate(4500);
        sfx.fanfare();
        vibrate([80, 60, 80, 60, 200]);
      }, 200);
      addRecord({
        id: uid('g'),
        game: 'alias',
        at: Date.now(),
        topic: safeTopics.map((t) => TOPIC_BY_ID[t]?.title).join(', '),
        sides: next.map((t) => ({ name: t.name, members: t.members, score: t.score, color: t.color })),
        winner: next[w].name,
        players: stats.current,
      });
    } else setPhase('score');
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y < -80 || info.velocity.y < -500) mark('guessed');
    else if (info.offset.y > 80 || info.velocity.y > 500) mark('skipped');
  };

  return (
    <Instructions gameId="alias" title="Элиас" glow="#9B7BFF" steps={STEPS}>
      {phase === 'setup' && (
        <Screen back="/games" title="Элиас" subtitle="Объясняй слова, не называя их" glow="#9B7BFF" noTabbar>
          <section className="section section--first">
            <SectionHeader title="Команды" subtitle="Можно вписать игроков — будут объяснять по очереди" />
            <TeamsEditor teams={drafts} onChange={setDrafts} />
          </section>
          <section className="section">
            <SectionHeader title="Темы слов" subtitle="Можно несколько" />
            <TopicPicker value={topics} onChange={setTopics} />
          </section>
          <section className="section">
            <SectionHeader title="Настройки" />
            <div className="card">
              <Label>Время раунда</Label>
              <div className="mt-2">
                <Segmented id="alias-time" value={roundSec} onChange={setRoundSec} options={[30, 60, 90, 120].map((v) => ({ value: v, label: `${v} с` }))} />
              </div>
              <Label className="mt-4" >Очки до победы</Label>
              <div className="mt-2">
                <Segmented id="alias-target" value={target} onChange={setTarget} options={[20, 30, 50, 75].map((v) => ({ value: v, label: String(v) }))} />
              </div>
              <label className="setting-row mt-3">
                <span className="stack-tight">
                  <span className="t-body">Штраф за пропуск</span>
                  <span className="t-small c-3">Пропущенное слово — минус очко</span>
                </span>
                <Toggle checked={skipPenalty} onChange={setSkipPenalty} label="Штраф за пропуск" />
              </label>
            </div>
          </section>
          <div className="section">
            <Button size="lg" block onClick={start}>
              Начать игру
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'ready' && teams.length > 0 && (
        <main className="screen screen--no-tabbar game-ready" style={{ '--glow': teams[current.team].color } as Style}>
          <div className="screen-glow" aria-hidden />
          <div className="screen-top">
            <IconButton label="Выйти" icon={<X size={22} />} onClick={() => setPhase('setup')} />
            <span className="label">Раунд {Math.floor(round / teams.length) + 1}</span>
          </div>
          <motion.div className="game-ready__inner" initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <Label>Объясняет команда</Label>
            <h1 className="t-display" style={{ color: teams[current.team].color }}>
              {teams[current.team].name}
            </h1>
            {current.player && <p className="t-h2">🎤 {current.player}</p>}
            <p className="t-body c-2">
              {roundSec} секунд · {safeTopics.map((t) => TOPIC_BY_ID[t]?.emoji).join(' ')}
            </p>
            <Button
              size="lg"
              block
              icon={<Play size={20} />}
              onClick={() => {
                setWords([]);
                setLast(null);
                setPaused(false);
                reset();
                setPhase('play');
              }}
            >
              Старт!
            </Button>
          </motion.div>
          <div className="mt-6">
            <Scoreboard rows={teams.map((t) => ({ name: t.name, color: t.color, score: t.score }))} target={target} highlight={current.team} />
          </div>
        </main>
      )}

      {phase === 'play' && (
        <main className="screen screen--no-tabbar play-screen">
          <div className="screen-top">
            <IconButton label={paused ? 'Продолжить' : 'Пауза'} icon={paused ? <Play size={22} /> : <Pause size={22} />} onClick={() => setPaused((p) => !p)} />
            <span className="label">
              ✓ {words.filter((w) => w.result === 'guessed').length} · ✕ {words.filter((w) => w.result === 'skipped').length}
            </span>
          </div>
          <div className="play-screen__timer">
            <ProgressRing progress={left / roundSec} size={132} stroke={10} color={left <= 10 ? 'var(--danger)' : teams[current.team].color}>
              <span className={`t-huge ${left <= 10 ? 'timer-warn' : ''}`}>{left}</span>
            </ProgressRing>
          </div>
          <div className="play-screen__hint">
            <ChevronsUp size={20} /> <span className="t-small c-3">свайп вверх — угадали</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={pos}
              className="word-card card card--lg glow-card"
              style={{ '--glow': teams[current.team].color } as Style}
              drag={paused ? false : 'y'}
              dragSnapToOrigin
              onDragEnd={onDragEnd}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.1 } }}
              transition={spring}
            >
              {paused ? <span className="t-h1 c-3">Пауза</span> : <span className="word-card__word balance">{word}</span>}
            </motion.div>
          </AnimatePresence>
          <div className="play-screen__hint">
            <ChevronsDown size={20} /> <span className="t-small c-3">свайп вниз — пропуск</span>
          </div>
          <div className="play-buttons">
            <Button size="lg" variant="danger" className="flex-1" icon={<X size={22} />} disabled={paused} onClick={() => mark('skipped')}>
              Пропуск
            </Button>
            <Button size="lg" variant="success" className="flex-1" icon={<Check size={22} />} disabled={paused} onClick={() => mark('guessed')}>
              Угадано
            </Button>
          </div>
        </main>
      )}

      {phase === 'last' && (
        <Screen title="Время вышло!" subtitle="Последнее слово — общее: кто угадал первым?" glow="#FFD36B" noTabbar>
          <div className="card card--lg glow-card word-card word-card--static" style={{ '--glow': '#FFD36B' } as Style}>
            <span className="word-card__word balance">{word}</span>
          </div>
          <div className="stack mt-5">
            {teams.map((t, i) => (
              <Button
                key={t.name + i}
                size="lg"
                block
                variant="outline"
                color={t.color}
                onClick={() => {
                  setLast({ word, team: i });
                  setPos((p) => p + 1);
                  sfx.success();
                  setPhase('review');
                }}
              >
                Угадала «{t.name}»
              </Button>
            ))}
            <Button
              variant="ghost"
              block
              onClick={() => {
                setLast({ word, team: null });
                setPos((p) => p + 1);
                setPhase('review');
              }}
            >
              Никто не угадал
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'review' && (
        <Screen title="Проверка слов" subtitle="Нажми на слово, чтобы поменять отметку" glow={teams[current.team]?.color} noTabbar>
          <div className="review-list">
            {words.length === 0 && <p className="t-body c-2">В этом раунде слов не было — бывает!</p>}
            {words.map((w, i) => (
              <button
                key={i}
                type="button"
                className={`review-item review-item--${w.result}`}
                onClick={() => setWords((arr) => arr.map((x, j) => (j === i ? { ...x, result: x.result === 'guessed' ? 'skipped' : 'guessed' } : x)))}
              >
                <span className="review-item__icon">{w.result === 'guessed' ? <Check size={18} /> : <X size={18} />}</span>
                <span className="t-body flex-1">{w.word}</span>
                <span className="t-small c-3">{w.result === 'guessed' ? '+1' : skipPenalty ? '−1' : '0'}</span>
              </button>
            ))}
            {last && (
              <div className="review-item review-item--last">
                <span className="review-item__icon">⏰</span>
                <span className="t-body flex-1">{last.word}</span>
                <span className="t-small c-3">{last.team === null ? 'никто' : `+1 «${teams[last.team].name}»`}</span>
              </div>
            )}
          </div>
          <Button size="lg" block className="mt-5" onClick={finishRound}>
            Записать очки
          </Button>
        </Screen>
      )}

      {phase === 'score' && (
        <Screen title="Табло" subtitle={`Следующей объясняет «${teams[(current.team) % teams.length]?.name}»`} glow="#9B7BFF" noTabbar>
          <Scoreboard rows={teams.map((t) => ({ name: t.name, color: t.color, score: t.score }))} target={target} highlight={current.team} />
          <div className="stack mt-5">
            <Button size="lg" block onClick={() => setPhase('ready')}>
              Следующий раунд
            </Button>
            <Button variant="ghost" block onClick={() => setPhase('setup')}>
              Закончить игру
            </Button>
          </div>
        </Screen>
      )}

      {phase === 'win' && winner !== null && (
        <Screen title="Победа! 🏆" subtitle={`Команда «${teams[winner].name}» объясняет лучше всех`} glow={teams[winner].color} noTabbar>
          <motion.div className="win-badge" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
            🏆
          </motion.div>
          <Scoreboard rows={[...teams].sort((a, b) => b.score - a.score).map((t) => ({ name: t.name, color: t.color, score: t.score }))} />
          <div className="stack mt-5">
            <Button size="lg" block icon={<RotateCcw size={20} />} onClick={start}>
              Реванш
            </Button>
            <Button variant="secondary" block icon={<Trophy size={18} />} onClick={() => nav('/games/champion')}>
              Чемпион компании
            </Button>
            <Button variant="ghost" block onClick={() => setPhase('setup')}>
              Новая игра
            </Button>
          </div>
        </Screen>
      )}
    </Instructions>
  );
}

