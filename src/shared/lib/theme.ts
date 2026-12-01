import { useEffect } from 'react';
import { useApp } from '@/store/app';

function apply(theme: 'system' | 'light' | 'dark') {
  let t = theme;
  if (t === 'system') {
    try {
      t = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch {
      t = 'dark';
    }
  }
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', t === 'light' ? '#F5F1EA' : '#0B0B0F');
}

export function useThemeSync(): void {
  const theme = useApp((s) => s.settings.theme);
  useEffect(() => {
    apply(theme);
    if (theme !== 'system') return;
    try {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      const fn = () => apply('system');
      mq.addEventListener('change', fn);
      return () => mq.removeEventListener('change', fn);
    } catch {
      return;
    }
  }, [theme]);
}
