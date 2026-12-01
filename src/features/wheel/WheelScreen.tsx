import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Pencil, Plus, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/store/app';
import { Button, Chip, IconButton, Label, Screen, SectionHeader, Sheet, spring } from '@/shared/ui';
import { celebrate } from '@/shared/lib/confetti';
import { sfx } from '@/shared/lib/sound';
import { vibrate } from '@/shared/lib/haptics';
import { uid } from '@/shared/lib/random';
import { ALL_WHEEL_OPTIONS, defaultWheel, type WheelOption } from '@/features/home/recommendations';
import { Wheel } from './Wheel';
import { useWheelStore } from './store';

const EMOJIS = ['🎯', '🍕', '🎤', '🧩', '🛁', '📺', '🃏', '💃', '🍳', '🚗', '📚', '🧘'];

export default function WheelScreen() {
  const nav = useNavigate();
  const context = useApp((s) => s.context);
  const custom = useWheelStore((s) => s.custom[context]);
  const setOptions = useWheelStore((s) => s.setOptions);
  const resetOptions = useWheelStore((s) => s.reset);
  const options = custom ?? defaultWheel(context);
  const [spin, setSpin] = useState(0);
  const [result, setResult] = useState<WheelOption | null>(null);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [spinning, setSpinning] = useState(false);
  const size = Math.min(340, typeof window !== 'undefined' ? window.innerWidth - 48 : 320);

  const save = (o: WheelOption[]) => setOptions(context, o);

  return (
    <Screen back="/more" title="Чем займёмся?" subtitle="Крутите колесо — пусть решит судьба" glow="wheel">
      <div className="wheel-wrap">
        <Wheel
          items={options}
          size={size}
          spinSignal={spin}
          onSpinStart={() => {
            setResult(null);
            setSpinning(true);
          }}
          onResult={(i) => {
            setSpinning(false);
            setResult(options[i]);
            celebrate(2500);
            sfx.fanfare();
            vibrate([40, 50, 80]);
          }}
        />
      </div>
      <p className="t-small c-3 center mt-3">Можно крутануть пальцем</p>

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div key={result.id} className="card card--lg glow-card wheel-result" style={{ '--glow': 'var(--glow-wheel)' } as Style} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={spring}>
            <span className="wheel-result__emoji">{result.emoji}</span>
            <Label>Судьба решила</Label>
            <h2 className="t-h1 balance">{result.label}</h2>
            <div className="row mt-3">
              <Button variant="secondary" className="flex-1" icon={<RotateCcw size={18} />} onClick={() => setSpin((s) => s + 1)}>
                Ещё раз
              </Button>
              {result.route && (
                <Button className="flex-1" icon={<ArrowRight size={18} />} onClick={() => nav(result.route!)}>
                  Поехали
                </Button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-5">
            <Button size="lg" block disabled={spinning || options.length < 2} onClick={() => setSpin((s) => s + 1)}>
              {spinning ? 'Крутится…' : 'Крутить!'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="section">
        <SectionHeader
          title="Варианты"
          subtitle={custom ? 'Ваш набор' : 'Набор для этой компании'}
          action={
            <Button variant="ghost" icon={<Pencil size={16} />} onClick={() => setEdit(true)}>
              Изменить
            </Button>
          }
        />
        <div className="row row--wrap">
          {options.map((o) => (
            <span key={o.id} className="badge badge--lg">
              {o.emoji} {o.label}
            </span>
          ))}
        </div>
      </section>

      <Sheet open={edit} onClose={() => setEdit(false)} title="Варианты колеса">
        <div className="stack">
          {options.map((o) => (
            <div key={o.id} className="row edit-row">
              <span className="t-body flex-1">
                {o.emoji} {o.label}
              </span>
              <IconButton label={`Убрать ${o.label}`} icon={<X size={18} />} disabled={options.length <= 2} onClick={() => save(options.filter((x) => x.id !== o.id))} />
            </div>
          ))}
        </div>
        <Label className="mt-5">Добавить из списка</Label>
        <div className="row row--wrap mt-2">
          {ALL_WHEEL_OPTIONS.filter((a) => !options.some((o) => o.id === a.id)).map((a) => (
            <Chip key={a.id} small onClick={() => save([...options, a])}>
              <Plus size={14} /> {a.emoji} {a.label}
            </Chip>
          ))}
        </div>
        <Label className="mt-5">Свой вариант</Label>
        <div className="row row--wrap mt-2">
          {EMOJIS.map((e) => (
            <Chip key={e} small active={emoji === e} onClick={() => setEmoji(e)}>
              {e}
            </Chip>
          ))}
        </div>
        <form
          className="row mt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim() || options.length >= 12) return;
            save([...options, { id: uid('w'), label: draft.trim(), emoji }]);
            setDraft('');
          }}
        >
          <input className="input flex-1" value={draft} maxLength={24} placeholder="Например: Караоке" onChange={(e) => setDraft(e.target.value)} />
          <IconButton label="Добавить" type="submit" icon={<Plus size={20} />} className="icon-btn--accent" />
        </form>
        {custom && (
          <Button variant="ghost" block className="mt-4" onClick={() => resetOptions(context)}>
            Вернуть набор по умолчанию
          </Button>
        )}
      </Sheet>
    </Screen>
  );
}
