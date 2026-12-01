import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { celebrate } from '@/shared/lib/confetti';
import { playSong, stopSong, onSongState } from '@/shared/lib/song';
import { vibrate } from '@/shared/lib/haptics';
import { Button, IconButton, spring } from '@/shared/ui';
import { useApp } from '@/store/app';
import { GiftBox } from './GiftBox';

export function GiftScreen() {
  const setGiftOpened = useApp((s) => s.setGiftOpened);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [canContinue, setCanContinue] = useState(false);

  useEffect(() => onSongState(setPlaying), []);

  const open = () => {
    if (opened) return;
    setOpened(true);
    vibrate([30, 40, 60]);
    playSong();
    setTimeout(() => celebrate(5000), 350);
    setTimeout(() => setCanContinue(true), 2200);
  };

  return (
    <main className="gift-screen">
      <div className="gift-screen__glow" aria-hidden />
      {opened && (
        <div className="gift-screen__top">
          <IconButton
            glass
            label={playing ? 'Выключить звук' : 'Спеть ещё раз'}
            icon={playing ? <Volume2 size={22} /> : <VolumeX size={22} />}
            onClick={() => (playing ? stopSong() : playSong())}
          />
        </div>
      )}
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.button
            key="closed"
            type="button"
            className="gift-screen__tap"
            onClick={open}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.3 }}
            aria-label="Открыть подарок"
          >
            <GiftBox />
            <div className="gift-screen__texts">
              <span className="label">Для самого лучшего папы</span>
              <h1 className="t-display balance">Нажми, чтобы открыть подарок 🎁</h1>
              <p className="t-body c-2">Сделай погромче — будет сюрприз</p>
            </div>
          </motion.button>
        ) : (
          <motion.div
            key="opened"
            className="gift-screen__opened"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...spring, delay: 0.1 }}
          >
            <GiftBox open />
            <h1 className="hero-title balance">
              Папуля, <br />с&nbsp;днём рождения!
            </h1>
            <p className="t-body c-2">(Папуля — Иванов Алексей Николаевич)</p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: canContinue ? 1 : 0, y: canContinue ? 0 : 12 }} className="gift-screen__cta">
              <Button size="lg" block disabled={!canContinue} onClick={() => setGiftOpened()}>
                Открыть приложение
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
