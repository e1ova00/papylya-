import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useApp } from '@/store/app';
import { ProfileEditor } from './ProfileEditor';
import { ProfilePicker } from './ProfilePicker';
import { ContextPicker } from './ContextPicker';
import { IconButton } from '@/shared/ui';
import { ChevronLeft } from 'lucide-react';

type Step = 'pick' | 'create' | 'context';

export function Onboarding() {
  const profiles = useApp((s) => s.profiles);
  const addProfile = useApp((s) => s.addProfile);
  const selectProfile = useApp((s) => s.selectProfile);
  const setContext = useApp((s) => s.setContext);
  const finish = useApp((s) => s.finishOnboarding);
  const context = useApp((s) => s.context);
  const [step, setStep] = useState<Step>(profiles.length ? 'pick' : 'create');

  return (
    <main className="screen screen--no-tabbar onboarding">
      <div className="screen-glow" style={{ ['--glow' as string]: 'var(--glow-party-3)' }} aria-hidden />
      <div className="screen-top">
        {step !== 'pick' && (step === 'context' || profiles.length) ? (
          <IconButton label="Назад" icon={<ChevronLeft size={24} />} onClick={() => setStep(profiles.length ? 'pick' : 'create')} />
        ) : (
          <span />
        )}
        <span className="label">Шаг {step === 'context' ? 2 : 1} из 2</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
          {step === 'pick' && (
            <>
              <header className="screen-head">
                <h1 className="t-display">Кто сегодня?</h1>
                <p className="t-body c-2">У каждого своё избранное, история и статистика игр</p>
              </header>
              <ProfilePicker
                onPick={(id) => {
                  selectProfile(id);
                  setStep('context');
                }}
                onAdd={() => setStep('create')}
              />
            </>
          )}
          {step === 'create' && (
            <>
              <header className="screen-head">
                <h1 className="t-display">{profiles.length ? 'Новый профиль' : 'Кто сегодня?'}</h1>
                <p className="t-body c-2">Как тебя называть? Профилей можно сделать сколько угодно</p>
              </header>
              <ProfileEditor
                initial={profiles.length ? undefined : { name: 'Папуля', emoji: '🎩', color: '#FF8A3D' }}
                submitLabel="Это я"
                onSubmit={(p) => {
                  const id = addProfile(p);
                  selectProfile(id);
                  setStep('context');
                }}
              />
            </>
          )}
          {step === 'context' && (
            <>
              <header className="screen-head">
                <h1 className="t-display">С кем ты сегодня?</h1>
                <p className="t-body c-2">Подберём фильмы и игры под компанию. Поменять можно в любой момент на главной</p>
              </header>
              <ContextPicker
                value={context}
                onPick={(c) => {
                  setContext(c);
                  finish();
                }}
              />
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
