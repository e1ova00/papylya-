import { Icon3D } from '@/shared/ui/Icon3D';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '@/store/app';
import { Pressable, fadeUp, staggerParent } from '@/shared/ui';

export function ProfilePicker({ onPick, onAdd }: { onPick: (id: string) => void; onAdd: () => void }) {
  const profiles = useApp((s) => s.profiles);
  const current = useApp((s) => s.currentProfileId);
  return (
    <motion.div className="profile-grid" variants={staggerParent} initial="hidden" animate="show">
      {profiles.map((p) => (
        <motion.div key={p.id} variants={fadeUp}>
          <Pressable className={`profile-tile ${p.id === current ? 'profile-tile--active' : ''}`} onClick={() => onPick(p.id)}>
            <span className="avatar avatar--lg" style={{ '--c': p.color } as Style}>
              <Icon3D e={p.emoji} size={64} />
            </span>
            <span className="t-small ellipsis">{p.name}</span>
          </Pressable>
        </motion.div>
      ))}
      <motion.div variants={fadeUp}>
        <Pressable className="profile-tile" onClick={onAdd}>
          <span className="avatar avatar--lg avatar--add">
            <Plus size={32} />
          </span>
          <span className="t-small c-2">Добавить</span>
        </Pressable>
      </motion.div>
    </motion.div>
  );
}
