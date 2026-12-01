import { motion } from 'framer-motion';
import { Clapperboard, Gamepad2, Home, LayoutGrid, Laugh } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { sfx } from '@/shared/lib/sound';
import { spring } from './index';

const TABS = [
  { to: '/', label: 'Главная', icon: Home, glow: 'var(--glow-party-2)', match: (p: string) => p === '/' },
  { to: '/movies', label: 'Фильмы', icon: Clapperboard, glow: 'var(--glow-movies)', match: (p: string) => p.startsWith('/movies') },
  { to: '/jokes', label: 'Анекдоты', icon: Laugh, glow: 'var(--glow-jokes)', match: (p: string) => p.startsWith('/jokes') },
  { to: '/games', label: 'Игры', icon: Gamepad2, glow: 'var(--glow-games)', match: (p: string) => p.startsWith('/games') },
  {
    to: '/more',
    label: 'Ещё',
    icon: LayoutGrid,
    glow: 'var(--glow-toasts)',
    match: (p: string) => /^\/(more|toasts|wheel|settings|install|about)/.test(p),
  },
];

export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="tabbar glass" aria-label="Основная навигация">
      {TABS.map((t) => {
        const active = t.match(pathname);
        const Icon = t.icon;
        return (
          <NavLink
            key={t.to}
            to={t.to}
            className={`tabbar__item ${active ? 'tabbar__item--active' : ''}`}
            style={{ '--c': t.glow } as Style}
            onClick={() => sfx.tap()}
            aria-current={active ? 'page' : undefined}
          >
            {active && <motion.span layoutId="tab-bg" className="tabbar__bg" transition={spring} />}
            <Icon size={22} strokeWidth={2} />
            <span>{t.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
