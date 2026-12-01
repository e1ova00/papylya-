// Скриншоты основных экранов в обеих темах на разных ширинах.
// Запуск: npm run build && npm run screenshots  (нужен Playwright в окружении)
// Аргументы: --only=home,movies  --widths=375,430  --themes=dark
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const WIDTHS = (args.widths ?? '375,390,430,768').split(',').map(Number);
const THEMES = (args.themes ?? 'dark,light').split(',');
const OUT = args.out ?? 'screenshots';
const BASE = 'http://localhost:4173/papylya-/';

const PAGES = [
  { name: 'gift', hash: '', state: 'fresh' },
  { name: 'onboarding', hash: '', state: 'gift' },
  { name: 'home', hash: '#/' },
  { name: 'home-friends', hash: '#/', context: 'friends' },
  { name: 'movies', hash: '#/movies' },
  { name: 'movie-detail', hash: '#/movies/m/odin-doma' },
  { name: 'together', hash: '#/movies/together' },
  { name: 'jokes', hash: '#/jokes' },
  { name: 'games', hash: '#/games' },
  { name: 'alias', hash: '#/games/alias' },
  { name: 'crocodile', hash: '#/games/crocodile' },
  { name: 'hat', hash: '#/games/hat' },
  { name: 'emoji', hash: '#/games/emoji' },
  { name: 'champion', hash: '#/games/champion' },
  { name: 'more', hash: '#/more' },
  { name: 'toasts', hash: '#/toasts' },
  { name: 'wheel', hash: '#/wheel' },
  { name: 'settings', hash: '#/settings' },
  { name: 'install', hash: '#/install' },
  { name: 'about', hash: '#/about' },
].filter((p) => !args.only || args.only.split(',').includes(p.name));

function appState(theme, kind, context = 'family') {
  if (kind === 'fresh') return { state: { settings: { theme } }, version: 1 };
  const base = {
    giftOpened: true,
    onboardingDone: kind !== 'gift',
    profiles: kind === 'gift' ? [] : [{ id: 'p1', name: 'Папуля', emoji: '🎩', color: '#FF8A3D', createdAt: 1 }],
    currentProfileId: kind === 'gift' ? null : 'p1',
    context,
    settings: { theme, sound: false, vibration: true, voice: 'beaver', hideAdult: false },
    data: {},
  };
  return { state: base, version: 1 };
}

const server = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));

const browser = await chromium.launch();
try {
  for (const theme of THEMES) {
    for (const w of WIDTHS) {
      mkdirSync(`${OUT}/${theme}-${w}`, { recursive: true });
      for (const p of PAGES) {
        const ctx = await browser.newContext({
          viewport: { width: w, height: w >= 768 ? 1024 : Math.round(w * 2.16) },
          deviceScaleFactor: 1,
          colorScheme: theme,
          reducedMotion: 'reduce',
          serviceWorkers: 'block',
        });
        const page = await ctx.newPage();
        const st = JSON.stringify(appState(theme, p.state, p.context));
        await page.addInitScript((s) => {
          try {
            if (!sessionStorage.getItem('__seeded')) {
              localStorage.clear();
              localStorage.setItem('papulya-app', s);
              sessionStorage.setItem('__seeded', '1');
            }
          } catch {
            /* ignore */
          }
        }, st);
        await page.goto(BASE + p.hash, { waitUntil: 'networkidle' }).catch(() => {});
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${OUT}/${theme}-${w}/${p.name}.png`, fullPage: args.full === '1' });
        await ctx.close();
      }
      console.log('done', theme, w);
    }
  }
} finally {
  await browser.close();
  server.kill();
}
