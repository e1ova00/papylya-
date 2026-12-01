// Звуки, синтезированные через Web Audio API: ничего не нужно скачивать.
import { useApp } from '@/store/app';

let ctx: AudioContext | null = null;

export function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Вызывать в обработчике первого тапа — разблокирует звук на iOS. */
export function unlockAudio(): void {
  const c = audio();
  if (!c) return;
  try {
    const b = c.createBuffer(1, 1, 22050);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start(0);
  } catch {
    /* ignore */
  }
}

function enabled(): boolean {
  try {
    return useApp.getState().settings.sound;
  } catch {
    return true;
  }
}

interface ToneOpts {
  freq: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  at?: number;
  slideTo?: number;
  attack?: number;
}

function tone({ freq, dur, type = 'sine', gain = 0.2, at = 0, slideTo, attack = 0.005 }: ToneOpts): void {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Нота «музыкальной шкатулки»: основной тон + обертоны с быстрым затуханием. */
function bell(freq: number, at: number, dur = 0.9, gain = 0.16): void {
  tone({ freq, dur, type: 'sine', gain, at, attack: 0.003 });
  tone({ freq: freq * 2, dur: dur * 0.6, type: 'sine', gain: gain * 0.35, at, attack: 0.003 });
  tone({ freq: freq * 3.01, dur: dur * 0.3, type: 'sine', gain: gain * 0.12, at, attack: 0.002 });
}

export const sfx = {
  tap() {
    if (enabled()) tone({ freq: 660, dur: 0.05, type: 'triangle', gain: 0.06 });
  },
  tick() {
    if (enabled()) tone({ freq: 1400, dur: 0.025, type: 'square', gain: 0.04 });
  },
  pop() {
    if (enabled()) tone({ freq: 400, slideTo: 900, dur: 0.12, type: 'sine', gain: 0.18 });
  },
  success() {
    if (!enabled()) return;
    bell(784, 0, 0.4, 0.12);
    bell(1175, 0.08, 0.5, 0.12);
  },
  fail() {
    if (enabled()) tone({ freq: 300, slideTo: 140, dur: 0.25, type: 'triangle', gain: 0.14 });
  },
  countdown() {
    if (enabled()) tone({ freq: 880, dur: 0.12, type: 'square', gain: 0.07 });
  },
  timeUp() {
    if (!enabled()) return;
    tone({ freq: 520, dur: 0.3, type: 'sawtooth', gain: 0.1 });
    tone({ freq: 390, dur: 0.6, type: 'sawtooth', gain: 0.1, at: 0.3 });
  },
  fanfare() {
    if (!enabled()) return;
    [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.11, 0.8, 0.13));
  },
  whoosh() {
    if (enabled()) tone({ freq: 200, slideTo: 1200, dur: 0.35, type: 'sine', gain: 0.08 });
  },
  /** «Бобриный» звук — два быстрых грызущих щелчка и писк */
  beaver() {
    if (!enabled()) return;
    tone({ freq: 180, dur: 0.05, type: 'square', gain: 0.1 });
    tone({ freq: 160, dur: 0.05, type: 'square', gain: 0.1, at: 0.09 });
    tone({ freq: 1200, slideTo: 1800, dur: 0.18, type: 'sine', gain: 0.12, at: 0.2 });
  },
  squeak() {
    if (!enabled()) return;
    tone({ freq: 1500, slideTo: 2600, dur: 0.12, type: 'sine', gain: 0.12 });
    tone({ freq: 1800, slideTo: 3000, dur: 0.1, type: 'sine', gain: 0.1, at: 0.15 });
  },
  grandpa() {
    if (!enabled()) return;
    // «Кхе-кхе»: короткие шумовые хлопки низким тоном
    tone({ freq: 110, slideTo: 80, dur: 0.12, type: 'sawtooth', gain: 0.12 });
    tone({ freq: 100, slideTo: 70, dur: 0.16, type: 'sawtooth', gain: 0.12, at: 0.18 });
  },
  rimshot() {
    if (!enabled()) return;
    tone({ freq: 220, slideTo: 110, dur: 0.1, type: 'triangle', gain: 0.18 });
    tone({ freq: 3000, dur: 0.05, type: 'square', gain: 0.04, at: 0.18 });
    tone({ freq: 2400, dur: 0.25, type: 'triangle', gain: 0.05, at: 0.26 });
  },
};

// Мелодия «Happy Birthday» (общественное достояние) для музыкальной шкатулки
const HB: Array<[number, number]> = [
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
  [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
  [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
  [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 3],
];

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

/** Запасной вариант песни: шкатулка через Web Audio. Возвращает длительность в секундах. */
export function playMusicBox(): number {
  const c = audio();
  if (!c) return 0;
  const beat = 0.42;
  let t = 0.05;
  for (const [n, d] of HB) {
    bell(midi(n + 12), t, Math.max(0.5, d * beat * 1.4), 0.14);
    t += d * beat;
  }
  return t;
}
