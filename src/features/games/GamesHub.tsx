import { motion } from 'framer-motion';
import { ChevronRight, Trophy, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAdultAllowed, useApp } from '@/store/app';
import { useGames } from '@/store/games';
import { GlowCard, Label, Screen, SectionHeader, fadeUp, staggerParent } from '@/shared/ui';
import { gameFits, gamesFor } from '@/features/home/recommendations';
import { TAG_LABELS } from './meta';
import { TOPICS } from './words';
import { CONTEXTS } from '@/store/types';

export default function GamesHub() {
  const nav = useNavigate();
  const context = useApp((s) => s.context);
  const adult = useAdultAllowed();
  const records = useGames((s) => s.records);
  const games = gamesFor(context);
  const ctx = CONTEXTS.find((c) => c.id === context)!;

  return (
    <Screen title="Игры" subtitle={`Для компании «${ctx.with.toLowerCase()}» — подходящие сверху`} glow="games">
      <motion.div className="stack" variants={staggerParent} initial="hidden" animate="show">
        {games.map((g) => {
          const fits = gameFits(g, context);
          return (
            <motion.div key={g.id} variants={fadeUp}>
              <GlowCard glow={g.glow} large className="game-card" onClick={() => nav(g.route)}>
                <span className="game-card__emoji">{g.emoji}</span>
                <span className="stack-tight">
                  <span className="row">
                    <span className="t-h1">{g.title}</span>
                    {fits && <span className="badge badge--fit">подходит</span>}
                  </span>
                  <span className="t-small c-2">{g.subtitle}</span>
                  <span className="row row--wrap game-card__tags">
                    <span className="badge">
                      <Users size={12} /> {g.minPlayers}–{g.maxPlayers}
                    </span>
                    <span className="badge">{g.minutes}</span>
                    {g.tags
                      .filter((t) => adult || t !== 'adult')
                      .map((t) => (
                        <span key={t} className="badge">
                          {TAG_LABELS[t]}
                        </span>
                      ))}
                  </span>
                </span>
                <ChevronRight size={22} className="c-3" />
              </GlowCard>
            </motion.div>
          );
        })}
      </motion.div>

      <section className="section">
        <GlowCard glow="#FFD36B" large className="promo-card promo-card--row" onClick={() => nav('/games/champion')}>
          <Trophy size={40} color="#FFD36B" />
          <span className="stack-tight">
            <Label>Рейтинг и история</Label>
            <span className="t-h2">Чемпион компании</span>
            <span className="t-small c-2">{records.length ? `Сыграно партий: ${records.length}` : 'Сыграйте первую партию'}</span>
          </span>
          <ChevronRight size={22} className="c-3" />
        </GlowCard>
      </section>

      <section className="section">
        <SectionHeader title="Темы для Элиаса" subtitle="По 200+ слов в каждой, без повторов" />
        <div className="topic-grid">
          {TOPICS.filter((t) => adult || !t.adult).map((t) => (
            <div key={t.id} className="topic-tile topic-tile--static" style={{ '--c': t.color } as Style}>
              <span className="topic-tile__emoji">{t.emoji}</span>
              <span className="topic-tile__title">{t.title}</span>
              <span className="topic-tile__count">{t.words.length} слов</span>
            </div>
          ))}
        </div>
      </section>
    </Screen>
  );
}
