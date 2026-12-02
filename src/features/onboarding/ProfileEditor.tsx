import { Icon3D } from '@/shared/ui/Icon3D';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { AVATARS, PROFILE_COLORS } from '@/store/types';
import { Button, Pressable } from '@/shared/ui';

export interface ProfileDraft {
  name: string;
  emoji: string;
  color: string;
}

export function ProfileEditor({
  initial,
  submitLabel = 'Сохранить',
  onSubmit,
  onDelete,
}: {
  initial?: Partial<ProfileDraft>;
  submitLabel?: string;
  onSubmit: (p: ProfileDraft) => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [emoji, setEmoji] = useState(initial?.emoji ?? AVATARS[0]);
  const [color, setColor] = useState(initial?.color ?? PROFILE_COLORS[0]);
  const valid = name.trim().length > 0;

  return (
    <div className="profile-editor">
      <div className="profile-editor__preview">
        <motion.div key={emoji + color} className="avatar avatar--xl" style={{ '--c': color } as Style} initial={{ scale: 0.85 }} animate={{ scale: 1 }}>
          <Icon3D e={emoji} size={80} />
        </motion.div>
      </div>
      <label className="field">
        <span className="label">Имя</span>
        <input className="input" value={name} maxLength={20} placeholder="Например, Папуля" onChange={(e) => setName(e.target.value)} autoFocus={!initial?.name} />
      </label>
      <div className="field">
        <span className="label">Аватар</span>
        <div className="emoji-grid">
          {AVATARS.map((a) => (
            <Pressable key={a} className={`emoji-cell ${a === emoji ? 'emoji-cell--active' : ''}`} onClick={() => setEmoji(a)} aria-label={`Аватар ${a}`}>
              <Icon3D e={a} size={32} />
            </Pressable>
          ))}
        </div>
      </div>
      <div className="field">
        <span className="label">Цвет</span>
        <div className="row row--wrap">
          {PROFILE_COLORS.map((c) => (
            <Pressable key={c} className="color-dot" style={{ background: c }} onClick={() => setColor(c)} aria-label={`Цвет ${c}`}>
              {c === color && <Check size={20} color="#111" />}
            </Pressable>
          ))}
        </div>
      </div>
      <Button size="lg" block disabled={!valid} onClick={() => valid && onSubmit({ name: name.trim(), emoji, color })}>
        {submitLabel}
      </Button>
      {onDelete && (
        <Button variant="danger" block onClick={onDelete}>
          Удалить профиль
        </Button>
      )}
    </div>
  );
}
