import confetti from 'canvas-confetti';
import { prefersReducedMotion } from './platform';

const COLORS = ['#FFB86B', '#FF6B8B', '#9B7BFF', '#45D6C4', '#FFD36B', '#3D5AFE'];

export function burst(): void {
  try {
    const reduced = prefersReducedMotion();
    confetti({ particleCount: reduced ? 40 : 120, spread: 80, origin: { y: 0.6 }, colors: COLORS, zIndex: 300, disableForReducedMotion: false });
  } catch {
    /* ignore */
  }
}

/** Праздничный салют на весь экран в течение `ms`. */
export function celebrate(ms = 3500): void {
  try {
    if (prefersReducedMotion()) {
      burst();
      return;
    }
    const end = Date.now() + ms;
    const frame = () => {
      confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: COLORS, zIndex: 300 });
      confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: COLORS, zIndex: 300 });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    confetti({ particleCount: 160, spread: 100, startVelocity: 45, origin: { y: 0.55 }, colors: COLORS, zIndex: 300 });
    frame();
  } catch {
    /* ignore */
  }
}
