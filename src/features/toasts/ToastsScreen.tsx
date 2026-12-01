import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Pause, RefreshCw, Share2, Trash2, Volume2, Wand2 } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useApp, useProfile, useProfileData } from '@/store/app';
import { Button, Chip, IconButton, Label, Screen, SectionHeader, Segmented, Slider, Toggle, showToast } from '@/shared/ui';
import { shareText } from '@/shared/lib/share';
import { useSpeaker } from '@/shared/lib/useSpeaker';
import { VOICES } from '@/shared/lib/speech';
import { sfx } from '@/shared/lib/sound';
import { uid } from '@/shared/lib/random';
import { OCCASIONS, RELATIONS, STYLES, fragmentCount, generateToast, type Gender, type Occasion, type ToastLength, type ToastOptions, type ToastStyle } from './engine';

const PATHOS = ['Скромно', 'Тепло', 'Торжественно', 'С размахом', 'Как тамада на большой свадьбе'];
const CRINGE = ['Без кринжа', 'Чуть-чуть', 'Заметно', 'Неловко', 'Испанский стыд'];

export default function ToastsScreen() {
  const profile = useProfile();
  const data = useProfileData();
  const updateData = useApp((s) => s.updateData);
  const { speakingId, toggle, voice } = useSpeaker();
  const setSettings = useApp((s) => s.setSettings);
  const resultRef = useRef<HTMLDivElement>(null);

  const [occasion, setOccasion] = useState<Occasion>('birthday');
  const [name, setName] = useState(profile?.name === 'Папуля' ? 'Папуля' : '');
  const [gender, setGender] = useState<Gender>('m');
  const [relationId, setRelationId] = useState('papa');
  const [pathos, setPathos] = useState(3);
  const [cringe, setCringe] = useState(2);
  const [length, setLength] = useState<ToastLength>('medium');
  const [style, setStyle] = useState<ToastStyle>('parable');
  const [tesha, setTesha] = useState(false);
  const [army, setArmy] = useState(false);
  const [unexpected, setUnexpected] = useState(false);
  const [toast, setToast] = useState<{ id: string; text: string } | null>(null);

  const relations = RELATIONS.filter((r) => r.gender === gender);
  const total = useMemo(() => fragmentCount(), []);

  const generate = () => {
    const opt: ToastOptions = { occasion, name, gender, relationId, pathos, cringe, length, style, tesha, army, unexpected };
    const t = generateToast(opt);
    setToast({ id: uid('t'), text: t.text });
    sfx.whoosh();
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const saved = toast ? data.favToasts.some((x) => x.text === toast.text) : false;
  const v = VOICES.find((x) => x.id === voice)!;

  return (
    <Screen back="/more" title="Генератор тостов" subtitle={`Очень смешные тосты из ${total} фрагментов — каждый раз новый`} glow="toasts">
      <section className="section section--first">
        <SectionHeader title="Повод" />
        <div className="row row--wrap">
          {OCCASIONS.map((o) => (
            <Chip key={o.id} active={occasion === o.id} color="var(--glow-toasts)" onClick={() => setOccasion(o.id)}>
              {o.emoji} {o.title}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader title="Кому" />
        <div className="stack">
          <input className="input" value={name} maxLength={24} placeholder="Имя (например, Папуля)" onChange={(e) => setName(e.target.value)} aria-label="Имя" />
          <Segmented
            id="toast-gender"
            value={gender}
            onChange={(g) => {
              setGender(g);
              setRelationId(RELATIONS.find((r) => r.gender === g)!.id);
            }}
            options={[
              { value: 'm', label: 'Ему' },
              { value: 'f', label: 'Ей' },
            ]}
          />
          <div className="row row--wrap">
            {relations.map((r) => (
              <Chip key={r.id} small active={relationId === r.id} color="var(--glow-toasts)" onClick={() => setRelationId(r.id)}>
                {r.nom}
              </Chip>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHeader title="Настрой" />
        <div className="card stack">
          <Slider label="🎺 Уровень пафоса" hint={PATHOS[pathos - 1]} min={1} max={5} value={pathos} onChange={setPathos} color="var(--glow-toasts)" />
          <Slider label="🫣 Уровень кринжа" hint={CRINGE[cringe - 1]} min={1} max={5} value={cringe} onChange={setCringe} color="var(--glow-toasts)" />
          <div>
            <Label>Длина</Label>
            <div className="mt-2">
              <Segmented
                id="toast-len"
                value={length}
                onChange={setLength}
                options={[
                  { value: 'short', label: 'Пока не нагрелось' },
                  { value: 'medium', label: 'Средний' },
                  { value: 'long', label: 'Пока все не уснут' },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHeader title="Стиль" />
        <div className="grid-2">
          {STYLES.map((s) => (
            <Chip key={s.id} active={style === s.id} color="var(--glow-toasts)" className="style-chip" onClick={() => setStyle(s.id)}>
              {s.emoji} {s.label}
            </Chip>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeader title="Приколы" />
        <div className="card">
          <label className="setting-row">
            <span className="t-body">👵 Упомянуть тёщу</span>
            <Toggle checked={tesha} onChange={setTesha} label="Упомянуть тёщу" />
          </label>
          <label className="setting-row">
            <span className="t-body">🪖 Вставить армейскую байку</span>
            <Toggle checked={army} onChange={setArmy} label="Армейская байка" />
          </label>
          <label className="setting-row">
            <span className="t-body">🌀 Закончить неожиданно</span>
            <Toggle checked={unexpected} onChange={setUnexpected} label="Неожиданная концовка" />
          </label>
        </div>
      </section>

      <div className="section">
        <Button size="lg" block icon={<Wand2 size={20} />} onClick={generate}>
          {toast ? 'Ещё вариант' : 'Сгенерировать тост'}
        </Button>
      </div>

      <div ref={resultRef} className="toast-result-anchor" />
      <AnimatePresence mode="wait">
        {toast && (
          <motion.section key={toast.id} className="section" initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }}>
            <article className="card card--lg glow-card toast-card" style={{ '--glow': 'var(--glow-toasts)' } as Style}>
              <Label>🥂 Тост</Label>
              <p className="toast-card__text pretty">{toast.text}</p>
              <div className="joke-card__actions">
                <Button variant={speakingId === toast.id ? 'secondary' : 'outline'} color="var(--glow-toasts)" icon={speakingId === toast.id ? <Pause size={18} /> : <Volume2 size={18} />} onClick={() => toggle(toast.id, toast.text)}>
                  {speakingId === toast.id ? 'Стоп' : `Озвучить ${v.emoji}`}
                </Button>
                <div className="row">
                  <IconButton label="Ещё вариант" icon={<RefreshCw size={20} />} onClick={generate} />
                  <IconButton
                    label={saved ? 'Уже в избранном' : 'В избранное'}
                    active={saved}
                    icon={<Heart size={20} fill={saved ? 'currentColor' : 'none'} />}
                    onClick={() => {
                      if (saved) updateData((d) => ({ ...d, favToasts: d.favToasts.filter((x) => x.text !== toast.text) }));
                      else {
                        updateData((d) => ({ ...d, favToasts: [{ id: toast.id, text: toast.text, createdAt: Date.now() }, ...d.favToasts].slice(0, 100) }));
                        sfx.pop();
                        showToast('Тост сохранён');
                      }
                    }}
                  />
                  <IconButton
                    label="Поделиться"
                    icon={<Share2 size={20} />}
                    onClick={async () => {
                      const r = await shareText(toast.text);
                      if (r === 'copied') showToast('Скопировано');
                    }}
                  />
                </div>
              </div>
            </article>
            <div className="row row--wrap mt-3">
              {VOICES.map((x) => (
                <Chip key={x.id} small active={voice === x.id} color="var(--glow-toasts)" onClick={() => setSettings({ voice: x.id })}>
                  {x.emoji} {x.name}
                </Chip>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {data.favToasts.length > 0 && (
        <section className="section">
          <SectionHeader title="Сохранённые тосты" subtitle={`${data.favToasts.length} шт.`} />
          <div className="stack">
            {data.favToasts.map((t) => (
              <article key={t.id} className="card saved-toast">
                <p className="t-small pretty clamp-3">{t.text}</p>
                <div className="row row--between mt-2">
                  <Button variant="ghost" icon={<Volume2 size={16} />} onClick={() => toggle(t.id, t.text)}>
                    {speakingId === t.id ? 'Стоп' : 'Озвучить'}
                  </Button>
                  <div className="row">
                    <IconButton label="Поделиться" icon={<Share2 size={18} />} onClick={() => shareText(t.text).then((r) => r === 'copied' && showToast('Скопировано'))} />
                    <IconButton label="Удалить" icon={<Trash2 size={18} />} onClick={() => updateData((d) => ({ ...d, favToasts: d.favToasts.filter((x) => x.id !== t.id) }))} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </Screen>
  );
}
