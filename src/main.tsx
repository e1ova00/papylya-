import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@/shared/ui/global.css';
import '@/shared/ui/screens.css';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';

// Автообновление: как только на сервере новая версия — ставим её и перезагружаем страницу.
// Проверяем обновления при каждом возвращении в приложение и раз в минуту.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    const check = () => {
      if (navigator.onLine) reg.update().catch(() => {});
    };
    setInterval(check, 60_000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check();
    });
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
