/* global document */
// Сквозная проверка основных сценариев в Chromium. Запуск: npm run build && node scripts/e2e-smoke.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = 'http://localhost:4174/papylya-/';
const server = spawn('npx', ['vite', 'preview', '--port', '4174', '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && !/wikipedia|Failed to load resource|ERR_/.test(m.text()) && errors.push('console: ' + m.text()));
const step = async (name, fn) => {
  try {
    await fn();
    console.log('✓', name);
  } catch (e) {
    console.log('✗', name, e.message.split('\n')[0]);
    await page.screenshot({ path: `e2e-fail-${name.replace(/[^a-zа-я0-9]+/gi, '_')}.png` }).catch(() => {});
    console.log('   URL:', page.url(), '| экран:', (await text().catch(() => '')).slice(0, 160));
    errors.push(name + ': ' + e.message.split('\n')[0]);
  }
};
const text = async () => (await page.innerText('body')).replace(/\s+/g, ' ');

try {
  await page.goto(BASE);
  await step('подарок', async () => {
    await page.getByRole('button', { name: 'Открыть подарок' }).click();
    await page.waitForTimeout(2600);
    const t = await text();
    if (!t.includes('Папуля, с днём рождения!')) throw new Error('нет поздравления: ' + t.slice(0, 300));
    await page.getByRole('button', { name: 'Открыть приложение' }).click();
  });
  await step('онбординг', async () => {
    await page.getByRole('button', { name: 'Это я' }).click();
    await page.getByText('Друзья', { exact: true }).click();
    await page.waitForTimeout(300);
    await page.waitForTimeout(400);
  });
  await step('главная: надписи', async () => {
    const t = await text();
    if (!t.includes('Папуля, с днём рождения!')) throw new Error('нет «Папуля, с днём рождения!»');
    if (t.includes('Иванов Алексей Николаевич')) throw new Error('ФИО не должно быть на главной');
    if (!t.includes('Анекдот дня')) throw new Error('нет анекдота дня');
  });
  await step('фильмы: текстовый запрос', async () => {
    await page.goto(BASE + '#/movies');
    await page.getByRole('textbox', { name: /Опиши/ }).fill('хочу, чтобы мой ребёнок офигел');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);
    const t = await text();
    if (!t.includes('Подборка')) throw new Error('не открылась подборка');
    if (!t.includes('С детьми')) throw new Error('не распознал «с детьми»');
    if (!/Зрелищно ↑/.test(t)) throw new Error('не распознал зрелищность');
  });
  await step('фильмы: карточка и «смотрели»', async () => {
    await page.locator('.movie-card').first().click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: /^Смотрели$/ }).click();
    await page.waitForTimeout(200);
    if (!(await text()).includes('Уже смотрели')) throw new Error('не отметилось');
  });
  await step('совместный выбор', async () => {
    await page.goto(BASE + '#/movies/together');
    const inputs = page.locator('input.input');
    await inputs.nth(0).fill('Маша');
    await inputs.nth(1).fill('Петя');
    await page.getByRole('button', { name: /Начать — 16 фильмов/ }).click();
    for (let p = 0; p < 2; p++) {
      await page.getByRole('button', { name: /поехали/ }).click();
      for (let i = 0; i < 16; i++) await page.getByRole('button', { name: i % 2 ? 'Хочу' : 'Не хочу' }).first().click();
    }
    await page.waitForTimeout(400);
    const t = await text();
    if (!/Совпадение|Совпадений нет/.test(t)) throw new Error('нет экрана результата');
  });
  await step('анекдоты: поиск', async () => {
    await page.goto(BASE + '#/jokes');
    await page.getByRole('radio', { name: 'Поиск' }).click();
    await page.getByRole('textbox', { name: /анекдот/ }).fill('как мужик пошёл на рыбалку, а жена');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    if (!(await text()).includes('Рыбалка')) throw new Error('не понял тему рыбалки');
  });
  await step('Элиас: раунд', async () => {
    await page.goto(BASE + '#/games/alias');
    await page.getByRole('button', { name: 'Пропустить' }).click();
    await page.getByRole('radio', { name: '30 с' }).click();
    await page.getByRole('button', { name: 'Начать игру' }).click();
    await page.getByRole('button', { name: 'Старт!' }).click();
    for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Угадано' }).click();
    await page.getByRole('button', { name: 'Пропуск' }).click();
    await page.waitForTimeout(31000);
    await page.getByRole('button', { name: /Угадала «Огурчики»/ }).click();
    await page.getByRole('button', { name: 'Записать очки' }).click();
    const t = await text();
    if (!/Табло/.test(t) || !/\b5\b/.test(t)) throw new Error('неверное табло: ' + t.slice(0, 200));
  });
  await step('тосты', async () => {
    await page.goto(BASE + '#/toasts');
    await page.getByRole('button', { name: 'Сгенерировать тост' }).click();
    await page.waitForTimeout(300);
    const t = await page.locator('.toast-card__text').innerText();
    if (t.length < 60 || /[[\]{}]/.test(t)) throw new Error('плохой тост');
  });
  await step('колесо', async () => {
    await page.goto(BASE + '#/wheel');
    await page.getByRole('button', { name: 'Крутить!' }).click();
    await page.waitForSelector('text=Судьба решила', { timeout: 15000 });
  });
  await step('эмодзи соло', async () => {
    await page.goto(BASE + '#/games/emoji');
    await page.getByRole('button', { name: 'Пропустить' }).click();
    await page.getByRole('radio', { name: /Соло/ }).click();
    await page.getByRole('button', { name: 'Играть' }).click();
    await page.locator('.play-screen .btn--secondary').first().click();
    await page.getByRole('button', { name: /Дальше|Итоги/ }).click();
  });
  await step('настройки: светлая тема', async () => {
    await page.goto(BASE + '#/settings');
    await page.getByRole('radio', { name: 'Светлая' }).click();
    const th = await page.evaluate(() => document.documentElement.dataset.theme);
    if (th !== 'light') throw new Error('тема не переключилась');
  });
} finally {
  console.log(errors.length ? '\nОШИБКИ:\n' + errors.join('\n') : '\nВсё чисто');
  await browser.close();
  server.kill();
  process.exit(errors.length ? 1 : 0);
}
