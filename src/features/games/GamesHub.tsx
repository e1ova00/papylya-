import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { Icon3D } from '@/shared/ui/Icon3D';
import { useNavigate } from 'react-router-dom';
import { useAdultAllowed, useApp } from '@/store/app';
import { useGames } from '@/store/games';
import { Pressable, Screen, SectionHeader, fadeUp, staggerParent } from '@/shared/ui';
import { gameFits, gamesFor } from '@/features/home/recommendations';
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
    <Screen title="Игры" subtitle={`Для компании «${ctx.with.toLowerCase()}» — подходящие сверху`} >
      <motion.div className="grid-2" variants={staggerParent} initial="hidden" animate="show">
        {games.map((g) => {
          const fits = gameFits(g, context);
          return (
            <motion.div key={g.id} variants={fadeUp}>
              <Pressable className="device-card device-card--tall" onClick={() => nav(g.route)}>
                <Icon3D e={g.emoji} size={72} />
                <span className="device-card__btn" aria-hidden>
                  <Play size={16} fill="currentColor" />
                </span>
                <span className="device-card__texts">
                  <span className="device-card__title">{g.title}</span>
                  <span className="device-card__sub">{g.subtitle}</span>
                  <span className="device-card__meta">
                    {fits && <i className="dot-ok" />}
                    {g.minPlayers}–{g.maxPlayers} игроков
                  </span>
                </span>
              </Pressable>
            </motion.div>
          );
        })}
      </motion.div>

      <section className="section">
        <Pressable className="promo-tile" style={{ '--glow': '#ffcf6b' } as Style} onClick={() => nav('/games/champion')}>
          <span className="stack-tight">
            <span className="promo-tile__title">Чемпион компании</span>
            <span className="promo-tile__sub">{records.length ? `Сыграно партий: ${records.length}` : 'Рейтинг, звания и история партий'}</span>
          </span>
          <Icon3D e="🏆" size={88} />
        </Pressable>
      </section>

      <section className="section">
        <SectionHeader title="Темы для Элиаса" subtitle="По 200+ слов в каждой, без повторов" />
        <div className="topic-grid">
          {TOPICS.filter((t) => adult || !t.adult).map((t) => (
            <div key={t.id} className="topic-tile topic-tile--static" style={{ '--c': t.color } as Style}>
              <Icon3D e={t.emoji} size={40} />
              <span className="topic-tile__title">{t.title}</span>
              <span className="topic-tile__count">{t.words.length} слов</span>
            </div>
          ))}
        </div>
      </section>
    </Screen>
  );
}
