import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { CONTEXTS, type ContextMode } from '@/store/types';
import { Pressable, fadeUp, staggerParent } from '@/shared/ui';
import { Icon3D } from '@/shared/ui/Icon3D';

const GLOW: Record<ContextMode, string> = {
  family: '#ffe3c2',
  friends: '#ff8a6b',
  partner: '#f39bc2',
  solo: '#8f8cf0',
};

const HINT: Record<ContextMode, string> = {
  family: 'Семейное кино, Крокодил, эмодзи',
  friends: 'Элиас, Шляпа, тосты',
  partner: 'Кино и игры для двоих',
  solo: 'Фильмы для себя, анекдоты',
};

export function ContextPicker({ value, onPick }: { value?: ContextMode; onPick: (c: ContextMode) => void }) {
  return (
    <motion.div className="grid-2" variants={staggerParent} initial="hidden" animate="show">
      {CONTEXTS.map((c) => (
        <motion.div key={c.id} variants={fadeUp}>
          <Pressable className={`glow-tile context-tile ${value && value !== c.id ? 'glow-tile--off' : ''}`} style={{ '--glow': GLOW[c.id] } as Style} onClick={() => onPick(c.id)} aria-pressed={value === c.id}>
            {value === c.id && (
              <span className="tile-check">
                <Check size={14} />
              </span>
            )}
            <Icon3D e={c.emoji} size={72} />
            <span className="context-tile__texts">
              <span className="context-tile__title">{c.label}</span>
              <span className="context-tile__sub">{HINT[c.id]}</span>
            </span>
          </Pressable>
        </motion.div>
      ))}
    </motion.div>
  );
}
