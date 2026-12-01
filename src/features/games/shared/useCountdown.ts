import { useEffect, useRef, useState } from 'react';
import { sfx } from '@/shared/lib/sound';
import { vibrate } from '@/shared/lib/haptics';

/** Таймер раунда: звук и вибрация на последних 10 секундах и в конце. */
export function useCountdown(total: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(total);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const deadline = useRef<number | null>(null);

  useEffect(() => {
    setLeft(total);
    deadline.current = null;
  }, [total]);

  useEffect(() => {
    if (!running) {
      deadline.current = null;
      return;
    }
    deadline.current = Date.now() + left * 1000;
    let last = left;
    const t = setInterval(() => {
      const remain = Math.max(0, Math.ceil((deadline.current! - Date.now()) / 1000));
      if (remain !== last) {
        last = remain;
        setLeft(remain);
        if (remain === 10) {
          sfx.countdown();
          vibrate([60, 60, 60]);
        } else if (remain > 0 && remain < 6) {
          sfx.countdown();
          vibrate(30);
        }
        if (remain === 0) {
          clearInterval(t);
          sfx.timeUp();
          vibrate([200, 80, 200]);
          endRef.current();
        }
      }
    }, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return { left, reset: () => setLeft(total) };
}
