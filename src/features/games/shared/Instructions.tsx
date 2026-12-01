import { AnimatePresence, motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { useApp, useProfileData } from '@/store/app';
import { Button, Label, Screen, Toggle } from '@/shared/ui';

export interface InstructionStep {
  emoji: string;
  title: string;
  text: string;
}

/** Краткая инструкция карточками перед игрой с флажком «больше не показывать». */
export function Instructions({
  gameId,
  title,
  glow,
  steps,
  children,
}: {
  gameId: string;
  title: string;
  glow: string;
  steps: InstructionStep[];
  children: ReactNode;
}) {
  const data = useProfileData();
  const updateData = useApp((s) => s.updateData);
  const hidden = data.hiddenInstructions.includes(gameId);
  const [done, setDone] = useState(hidden);
  const [i, setI] = useState(0);
  const [dontShow, setDontShow] = useState(false);

  if (done) return <>{children}</>;
  const s = steps[i];
  const last = i === steps.length - 1;

  return (
    <Screen back="/games" title={title} subtitle="Как играть" glow={glow} noTabbar>
      <div className="instr">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            className="card card--lg glow-card instr__card"
            style={{ '--glow': glow } as Style}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.22 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 && !last) setI(i + 1);
              if (info.offset.x > 60 && i > 0) setI(i - 1);
            }}
          >
            <span className="instr__emoji">{s.emoji}</span>
            <Label>
              Шаг {i + 1} из {steps.length}
            </Label>
            <h2 className="t-h1">{s.title}</h2>
            <p className="t-body c-2 pretty">{s.text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="instr__dots" aria-hidden>
          {steps.map((_, k) => (
            <i key={k} className={k === i ? 'on' : ''} />
          ))}
        </div>
        <label className="setting-row instr__check">
          <span className="t-small">Больше не показывать</span>
          <Toggle checked={dontShow} onChange={setDontShow} label="Больше не показывать" />
        </label>
        <div className="row">
          {!last && (
            <Button variant="ghost" onClick={() => finish()}>
              Пропустить
            </Button>
          )}
          <Button size="lg" className="flex-1" onClick={() => (last ? finish() : setI(i + 1))}>
            {last ? 'Понятно, играем' : 'Дальше'}
          </Button>
        </div>
      </div>
    </Screen>
  );

  function finish() {
    if (dontShow) updateData((d) => ({ ...d, hiddenInstructions: [...new Set([...d.hiddenInstructions, gameId])] }));
    setDone(true);
  }
}
