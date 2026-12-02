import { Icon3D } from '@/shared/ui/Icon3D';
import { motion } from 'framer-motion';
import { ChevronRight, Download, Heart, Settings, Trophy, Users } from 'lucide-react';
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
    <Screen title="Ещё" subtitle="Тосты, колесо и настройки">
      <div className="grid-2">
        <GlowCard glow="toasts" large className="more-tile glow-tile" style={{ '--glow': '#ff8f7a' } as Style} onClick={() => nav('/toasts')}>
          <Icon3D e="🥂" size={72} />
          <span className="t-h2">Тосты</span>
          <Label>Очень смешные</Label>
        </GlowCard>
        <GlowCard glow="wheel" large className="more-tile glow-tile" style={{ '--glow': '#7fc8f0' } as Style} onClick={() => nav('/wheel')}>
          <Icon3D e="🎡" size={72} />
          <span className="t-h2">Колесо</span>
          <Label>Чем займёмся?</Label>
        </GlowCard>
      </div>
      <Pressable
        className="promo-tile mt-3"
        style={{ '--glow': 'var(--hero-b)' } as Style}
        onClick={() => {
          playSong();
          celebrate(4000);
        }}
      >
        <span className="stack-tight">
          <span className="promo-tile__title">Спеть ещё раз</span>
          <span className="promo-tile__sub">Песня и конфетти для Папули</span>
        </span>
        <Icon3D e="🎂" size={80} />
      </Pressable>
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
      <p className="t-small c-3 center mt-5">Версия 2 · новый дизайн</p>
    </Screen>
  );
}
