import { motion } from 'framer-motion';
import { ChevronRight, Download, Heart, Music, Settings, Trophy, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlowCard, Label, Pressable, Screen, fadeUp, staggerParent } from '@/shared/ui';
import { playSong } from '@/shared/lib/song';
import { celebrate } from '@/shared/lib/confetti';
import { isStandalone } from '@/shared/lib/platform';

export default function MoreScreen() {
  const nav = useNavigate();
  const rows = [
    { icon: <Trophy size={22} />, title: 'Чемпион компании', sub: 'Рейтинг и история партий', to: '/games/champion' },
    { icon: <Users size={22} />, title: 'Профили', sub: 'Кто сегодня? Добавить, переименовать', to: '/settings/profiles' },
    { icon: <Settings size={22} />, title: 'Настройки', sub: 'Тема, звук, голос, 18+', to: '/settings' },
    ...(isStandalone() ? [] : [{ icon: <Download size={22} />, title: 'Как установить на телефон', sub: 'Иконка на главном экране', to: '/install' }]),
    { icon: <Heart size={22} />, title: 'О приложении', sub: 'Сделано с любовью', to: '/about' },
  ];
  return (
    <Screen title="Ещё" subtitle="Тосты, колесо и настройки" glow="toasts">
      <div className="grid-2">
        <GlowCard glow="toasts" large className="more-tile" onClick={() => nav('/toasts')}>
          <span className="more-tile__emoji">🥂</span>
          <span className="t-h2">Тосты</span>
          <Label>Очень смешные</Label>
        </GlowCard>
        <GlowCard glow="wheel" large className="more-tile" onClick={() => nav('/wheel')}>
          <span className="more-tile__emoji">🎡</span>
          <span className="t-h2">Колесо</span>
          <Label>Чем займёмся?</Label>
        </GlowCard>
      </div>
      <GlowCard
        glow="party"
        className="promo-card promo-card--row mt-3"
        onClick={() => {
          playSong();
          celebrate(4000);
        }}
      >
        <Music size={28} />
        <span className="stack-tight">
          <span className="t-h2">Спеть ещё раз</span>
          <span className="t-small c-2">Песня и конфетти для Папули</span>
        </span>
      </GlowCard>
      <motion.div className="card list-card section" variants={staggerParent} initial="hidden" animate="show">
        {rows.map((r) => (
          <motion.div key={r.to} variants={fadeUp}>
            <Pressable className="list-row" onClick={() => nav(r.to)}>
              <span className="list-row__icon">{r.icon}</span>
              <span className="stack-tight">
                <span className="t-body">{r.title}</span>
                <span className="t-small c-3">{r.sub}</span>
              </span>
              <ChevronRight size={20} className="c-3" />
            </Pressable>
          </motion.div>
        ))}
      </motion.div>
    </Screen>
  );
}
