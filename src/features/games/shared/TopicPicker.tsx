import { Icon3D } from '@/shared/ui/Icon3D';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useAdultAllowed, useApp, useProfileData } from '@/store/app';
import { Button, Pressable, Sheet } from '@/shared/ui';
import { TOPICS } from '../words';

/** Выбор тем слов (несколько). 18+ темы скрыты в «Семье» и требуют подтверждения возраста. */
export function TopicPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const adultAllowed = useAdultAllowed();
  const data = useProfileData();
  const updateData = useApp((s) => s.updateData);
  const [ask, setAsk] = useState<string | null>(null);
  const topics = TOPICS.filter((t) => adultAllowed || !t.adult);

  const toggle = (id: string, adult?: boolean) => {
    if (value.includes(id)) {
      if (value.length > 1) onChange(value.filter((x) => x !== id));
      return;
    }
    if (adult && !data.adultConfirmed) {
      setAsk(id);
      return;
    }
    onChange([...value, id]);
  };

  return (
    <>
      <div className="topic-grid">
        {topics.map((t) => {
          const on = value.includes(t.id);
          return (
            <Pressable key={t.id} className={`topic-tile ${on ? 'topic-tile--on' : ''}`} style={{ '--c': t.color } as Style} onClick={() => toggle(t.id, t.adult)} aria-pressed={on}>
              <Icon3D e={t.emoji} size={40} />
              <span className="topic-tile__title">{t.title}</span>
              <span className="topic-tile__count">{t.words.length} слов</span>
              {on && (
                <span className="topic-tile__check">
                  <Check size={14} />
                </span>
              )}
            </Pressable>
          );
        })}
      </div>
      {!adultAllowed && <p className="t-small c-3 mt-2">18+ темы скрыты: выбран режим «С семьёй» или они выключены в настройках</p>}
      <Sheet open={!!ask} onClose={() => setAsk(null)} title="Тебе есть 18?">
        <p className="t-body c-2">В этой теме крепкие словечки и взрослый юмор. Без пошлости, но детям такое не показываем.</p>
        <div className="stack mt-5">
          <Button
            size="lg"
            block
            onClick={() => {
              updateData((d) => ({ ...d, adultConfirmed: true }));
              if (ask) onChange([...value, ask]);
              setAsk(null);
            }}
          >
            Да, мне есть 18
          </Button>
          <Button variant="ghost" block onClick={() => setAsk(null)}>
            Нет, в другой раз
          </Button>
        </div>
      </Sheet>
    </>
  );
}
