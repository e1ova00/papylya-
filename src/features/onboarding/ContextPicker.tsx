import { motion } from 'framer-motion';
import { CONTEXTS, type ContextMode } from '@/store/types';
import { Pressable, fadeUp, staggerParent } from '@/shared/ui';

const GLOW: Record<ContextMode, string> = {
  family: 'var(--glow-jokes)',
  friends: 'var(--glow-games)',
  partner: 'var(--glow-toasts)',
  solo: 'var(--glow-wheel)',
};

const HINT: Record<ContextMode, string> = {
  family: 'Семейное кино, Крокодил, эмодзи-загадки',
  friends: 'Элиас, Шляпа, тосты и 18+ темы',
  partner: 'Кино для двоих и игры на пару',
  solo: 'Фильмы для себя и анекдоты',
};

export function ContextPicker({ value, onPick }: { value?: ContextMode; onPick: (c: ContextMode) => void }) {
  return (
    <motion.div className="grid-2" variants={staggerParent} initial="hidden" animate="show">
      {CONTEXTS.map((c) => (
        <motion.div key={c.id} variants={fadeUp}>
          <Pressable
            className={`card card--button glow-card context-card ${value === c.id ? 'context-card--active' : ''}`}
            style={{ '--glow': GLOW[c.id] } as Style}
            onClick={() => onPick(c.id)}
          >
            <span className="context-card__emoji">{c.emoji}</span>
            <span className="t-h2">{c.label}</span>
            <span className="t-small c-2">{HINT[c.id]}</span>
          </Pressable>
        </motion.div>
      ))}
    </motion.div>
  );
}
