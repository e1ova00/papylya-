// Генерация PNG-иконок и сплэш-экранов из SVG с помощью Playwright (Chromium).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// Playwright берётся из окружения (глобально) — в зависимости проекта не добавляется
const { chromium } = require('playwright');
import { readFileSync } from 'node:fs';

const svg = readFileSync('public/favicon.svg', 'utf8');
const b64 = Buffer.from(svg).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage();

async function shot(html, w, h, path) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden">${html}</body></html>`);
  await page.screenshot({ path, omitBackground: false });
}

const img = (size, pad = 0, radius = true) =>
  `<div style="width:100%;height:100%;display:grid;place-items:center;background:#0B0B0F"><img src="data:image/svg+xml;base64,${b64}" style="width:${size - pad * 2}px;height:${size - pad * 2}px;${radius ? '' : 'clip-path:inset(0)'}"/></div>`;

await shot(img(192), 192, 192, 'public/icons/icon-192.png');
await shot(img(512), 512, 512, 'public/icons/icon-512.png');
// maskable: важная часть в безопасной зоне 80%
await shot(img(512, 52), 512, 512, 'public/icons/icon-maskable-512.png');
// apple-touch-icon без прозрачности: iOS сам скругляет углы
await shot(`<img src="data:image/svg+xml;base64,${b64}" style="width:180px;height:180px;transform:scale(1.28);transform-origin:center"/>`, 180, 180, 'public/apple-touch-icon.png');

const splashes = [
  [750, 1334], [1170, 2532], [1179, 2556], [1284, 2778], [1290, 2796], [828, 1792],
];
for (const [w, h] of splashes) {
  const s = Math.round(w * 0.32);
  await shot(
    `<div style="width:100%;height:100%;background:#0B0B0F;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${Math.round(w * 0.06)}px;font-family:system-ui,sans-serif;background-image:radial-gradient(60% 40% at 50% 40%, rgba(255,107,139,.35), transparent 70%)">
      <img src="data:image/svg+xml;base64,${b64}" style="width:${s}px;height:${s}px"/>
      <div style="color:#F5F3EF;font-size:${Math.round(w * 0.075)}px;font-weight:700;letter-spacing:-0.02em">Папуля</div>
    </div>`,
    w, h, `public/splash/splash-${w}x${h}.png`,
  );
}
await browser.close();
console.log('icons ok');
