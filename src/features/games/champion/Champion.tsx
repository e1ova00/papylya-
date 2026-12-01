import { Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGames } from '@/store/games';
import { Button, Card, EmptyState, Label, Screen, Segmented, Sheet } from '@/shared/ui';
import { GAMES } from '../meta';
import { computeStats, computeTitles } from './stats';

export default function Champion() {
  const nav = useNavigate();
  const records = useGames((s) => s.records);
  const clear = useGames((s) => s.clear);
  const [tab, setTab] = useState<'players' | 'teams' | 'history'>('players');
  const [confirm, setConfirm] = useState(false);
  const { players, teams } = useMemo(() => computeStats(records), [records]);
  const titles = useMemo(() => computeTitles(players), [players]);

  return (
    <Screen back="/games" title="Чемпион компании" subtitle="Рейтинг игроков и команд, звания и история партий" glow="#FFD36B">
      {records.length === 0 ? (
        <EmptyState emoji="🏆" glow="#FFD36B" title="Пока ни одной партии" hint="Сыграйте в Элиас, Крокодил, Шляпу или Эмодзи — и здесь появится рейтинг" action={<Button onClick={() => nav('/games')}>К играм</Button>} />
      ) : (
        <>
          {titles.length > 0 && (
            <div className="hscroll">
              {titles.map((t) => (
                <Card key={t.title} glow="#FFD36B" className="title-card">
                  <span className="title-card__emoji">{t.emoji}</span>
                  <Label>{t.title}</Label>
                  <span className="t-h2 ellipsis">{t.who}</span>
                  <span className="t-small c-2">{t.why}</span>
                </Card>
              ))}
            </div>
          )}
          <section className="section">
            <Segmented
              id="champ-tab"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'players', label: 'Игроки' },
                { value: 'teams', label: 'Команды' },
                { value: 'history', label: 'История' },
              ]}
            />
          </section>
          {tab === 'players' && (
            <section className="section stack">
              {players.map((p, i) => (
                <div key={p.name} className="rank-row">
                  <span className="rank-row__place">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
                  <span className="stack-tight">
                    <span className="t-body">{p.name}</span>
                    <span className="t-small c-3">
                      игр {p.games} · лучшая серия {p.bestStreak}
                      {p.explained ? ` · объяснил ${p.explained}` : ''}
                    </span>
                  </span>
                  <span className="rank-row__score">{p.wins}</span>
                </div>
              ))}
            </section>
          )}
          {tab === 'teams' && (
            <section className="section stack">
              {teams.length === 0 && <p className="t-body c-2">Командных игр пока не было</p>}
              {teams.map((t, i) => (
                <div key={t.name} className="rank-row">
                  <span className="rank-row__place">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
                  <span className="stack-tight">
                    <span className="t-body">{t.name}</span>
                    <span className="t-small c-3">
                      игр {t.games} · очков {t.points}
                    </span>
                  </span>
                  <span className="rank-row__score">{t.wins}</span>
                </div>
              ))}
            </section>
          )}
          {tab === 'history' && (
            <section className="section stack">
              {records.map((r) => {
                const g = GAMES.find((x) => x.id === r.game);
                return (
                  <Card key={r.id} className="history-card">
                    <div className="row row--between">
                      <span className="t-body">
                        {g?.emoji} {g?.title}
                      </span>
                      <span className="t-small c-3">{new Date(r.at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {r.topic && <span className="t-small c-3">{r.topic}</span>}
                    <div className="row row--wrap mt-2">
                      {r.sides.map((s) => (
                        <span key={s.name} className={`badge badge--lg ${r.winner === s.name ? 'badge--win' : ''}`}>
                          {r.winner === s.name ? '🏆 ' : ''}
                          {s.name}: {s.score}
                        </span>
                      ))}
                    </div>
                  </Card>
                );
              })}
              <Button variant="danger" block icon={<Trash2 size={18} />} onClick={() => setConfirm(true)}>
                Очистить историю
              </Button>
            </section>
          )}
        </>
      )}
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Очистить историю?">
        <p className="t-body c-2">Рейтинг и звания обнулятся. Это нельзя отменить.</p>
        <div className="stack mt-5">
          <Button
            variant="danger"
            size="lg"
            block
            onClick={() => {
              clear();
              setConfirm(false);
            }}
          >
            Да, очистить
          </Button>
          <Button variant="ghost" block onClick={() => setConfirm(false)}>
            Отмена
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}
