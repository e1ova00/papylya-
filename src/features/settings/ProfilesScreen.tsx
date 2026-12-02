import { Icon3D } from '@/shared/ui/Icon3D';
import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '@/store/app';
import { Button, IconButton, Pressable, Screen, Sheet } from '@/shared/ui';
import { ProfileEditor } from '@/features/onboarding/ProfileEditor';

export default function ProfilesScreen() {
  const [params] = useSearchParams();
  const profiles = useApp((s) => s.profiles);
  const current = useApp((s) => s.currentProfileId);
  const add = useApp((s) => s.addProfile);
  const update = useApp((s) => s.updateProfile);
  const remove = useApp((s) => s.removeProfile);
  const select = useApp((s) => s.selectProfile);
  const [editing, setEditing] = useState<string | null>(params.get('new') ? 'new' : null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const edited = profiles.find((p) => p.id === editing);

  return (
    <Screen back="/more" title="Профили" subtitle="У каждого — своё избранное, «уже смотрели» и статистика" glow="games">
      <div className="stack">
        {profiles.map((p) => (
          <div key={p.id} className={`card profile-row ${p.id === current ? 'profile-row--current' : ''}`} style={{ '--c': p.color } as Style}>
            <Pressable className="profile-row__main" onClick={() => select(p.id)}>
              <span className="avatar" style={{ '--c': p.color } as Style}>
                <Icon3D e={p.emoji} size={32} />
              </span>
              <span className="stack-tight">
                <span className="t-body">{p.name}</span>
                <span className="t-small c-3">{p.id === current ? 'Сейчас выбран' : 'Нажми, чтобы выбрать'}</span>
              </span>
            </Pressable>
            <IconButton label={`Изменить ${p.name}`} icon={<Pencil size={18} />} onClick={() => setEditing(p.id)} />
          </div>
        ))}
      </div>
      <Button size="lg" block variant="secondary" className="mt-5" icon={<Plus size={20} />} onClick={() => setEditing('new')}>
        Новый профиль
      </Button>

      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Новый профиль' : 'Профиль'}>
        {editing && (
          <ProfileEditor
            key={editing}
            initial={edited}
            submitLabel={editing === 'new' ? 'Создать' : 'Сохранить'}
            onSubmit={(d) => {
              if (editing === 'new') select(add(d));
              else update(editing, d);
              setEditing(null);
            }}
            onDelete={edited && profiles.length > 1 ? () => setConfirmDelete(edited.id) : undefined}
          />
        )}
      </Sheet>
      <Sheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Удалить профиль?">
        <p className="t-body c-2">Избранное и история этого профиля пропадут.</p>
        <div className="stack mt-5">
          <Button
            variant="danger"
            size="lg"
            block
            onClick={() => {
              if (confirmDelete) remove(confirmDelete);
              setConfirmDelete(null);
              setEditing(null);
            }}
          >
            Удалить
          </Button>
          <Button variant="ghost" block onClick={() => setConfirmDelete(null)}>
            Отмена
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}
