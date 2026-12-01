import { useApp } from '@/store/app';

export function vibrate(pattern: number | number[]): void {
  try {
    if (!useApp.getState().settings.vibration) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
  } catch {
    /* iOS не поддерживает — молча пропускаем */
  }
}
