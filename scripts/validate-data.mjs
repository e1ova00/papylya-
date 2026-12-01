// Проверка JSON-баз при сборке: количество, дубли, обязательные поля, корректность шкал.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const errors = [];
const warn = [];
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const fail = (msg) => errors.push(msg);

// ---------- Фильмы ----------
const tagsSrc = readFileSync('src/features/movies/tags.ts', 'utf8');
const MOVIE_TAGS = new Set([...tagsSrc.matchAll(/^\s+'?([a-z-]+)'?:\s'/gm)].map((m) => m[1]));
const movieDir = 'src/data/movies';
const movies = readdirSync(movieDir).filter((f) => f.endsWith('.json')).flatMap((f) => read(join(movieDir, f)).map((m) => ({ ...m, __file: f })));
const ids = new Set();
const titles = new Set();
for (const m of movies) {
  const where = `${m.__file}:${m.id}`;
  for (const k of ['id', 'title', 'year', 'country', 'min', 'genres', 'age', 'vibe', 's', 'w', 'tags']) if (m[k] === undefined) fail(`Фильм ${where}: нет поля ${k}`);
  if (ids.has(m.id)) fail(`Фильм: дубль id ${m.id}`);
  ids.add(m.id);
  const tk = `${m.title}|${m.year}`;
  if (titles.has(tk)) fail(`Фильм: дубль названия ${tk}`);
  titles.add(tk);
  if (!Array.isArray(m.s) || m.s.length !== 11 || m.s.some((v) => !Number.isInteger(v) || v < 0 || v > 5)) fail(`Фильм ${where}: шкалы "s" должны быть 11 целых чисел 0–5`);
  if (!Array.isArray(m.w) || m.w.length !== 6 || m.w.some((v) => !Number.isInteger(v) || v < 0 || v > 5)) fail(`Фильм ${where}: "w" должно быть 6 целых чисел 0–5`);
  for (const t of m.tags ?? []) if (!MOVIE_TAGS.has(t)) fail(`Фильм ${where}: неизвестный тег "${t}"`);
  if (typeof m.vibe !== 'string' || m.vibe.length < 60) fail(`Фильм ${where}: слишком короткое описание вайба`);
  if (m.year < 1920 || m.year > 2030) fail(`Фильм ${where}: странный год ${m.year}`);
  if (m.min < 5 || m.min > 900) fail(`Фильм ${where}: странная длительность ${m.min}`);
  if (!/^(0|6|12|16|18)\+$/.test(m.age)) fail(`Фильм ${where}: возраст должен быть вида 12+`);
  // здравый смысл разметки
  if (m.age === '18+' && m.w[0] > 1) fail(`Фильм ${where}: 18+ не может быть «с детьми» выше 1`);
  if (m.s[4] >= 4 && m.w[0] >= 3) fail(`Фильм ${where}: очень страшный фильм помечен как детский`);
}
if (movies.length < 300) fail(`Фильмов ${movies.length}, нужно минимум 300`);

// ---------- Анекдоты ----------
const jokes = read('src/data/jokes.json');
const topics = read('src/data/jokeTopics.json');
const jids = new Set();
const jtexts = new Set();
for (const j of jokes) {
  if (!j.id || !j.text || !j.topic || !j.level || !Array.isArray(j.tags)) fail(`Анекдот ${j.id}: нет обязательных полей`);
  if (jids.has(j.id)) fail(`Анекдот: дубль id ${j.id}`);
  jids.add(j.id);
  const norm = j.text.toLowerCase().replace(/[^а-яёa-z]/g, '');
  if (jtexts.has(norm)) fail(`Анекдот ${j.id}: дубль текста`);
  jtexts.add(norm);
  if (!topics[j.topic]) fail(`Анекдот ${j.id}: неизвестная тема ${j.topic}`);
  if (!['kids', 'family', 'adult'].includes(j.level)) fail(`Анекдот ${j.id}: неизвестный уровень ${j.level}`);
}
if (jokes.length < 500) fail(`Анекдотов ${jokes.length}, нужно минимум 500`);

// ---------- Слова для игр ----------
if (existsSync('src/data/words')) {
  const all = new Map();
  for (const f of readdirSync('src/data/words').filter((x) => x.endsWith('.json'))) {
    const t = read(join('src/data/words', f));
    for (const k of ['id', 'title', 'emoji', 'color', 'words']) if (t[k] === undefined) fail(`Тема слов ${f}: нет поля ${k}`);
    const seen = new Set();
    for (const w of t.words) {
      const n = w.toLowerCase().replace(/ё/g, 'е').trim();
      if (!n) fail(`Тема ${t.id}: пустое слово`);
      if (seen.has(n)) fail(`Тема ${t.id}: повтор слова «${w}»`);
      seen.add(n);
      if (all.has(n) && all.get(n) !== t.id) warn.push(`Слово «${w}» есть в темах ${all.get(n)} и ${t.id}`);
      all.set(n, t.id);
    }
    const min = t.min ?? 200;
    if (seen.size < min) fail(`Тема ${t.id}: ${seen.size} слов, нужно минимум ${min}`);
  }
}

// ---------- Эмодзи-загадки ----------
if (existsSync('src/data/emoji.json')) {
  const em = read('src/data/emoji.json');
  const seen = new Set();
  for (const e of em) {
    if (!e.e || !e.a || !e.d) fail(`Эмодзи-загадка: нет поля (${JSON.stringify(e)})`);
    if (seen.has(e.a)) fail(`Эмодзи-загадка: дубль ответа ${e.a}`);
    seen.add(e.a);
  }
  if (em.length < 150) fail(`Эмодзи-загадок ${em.length}, нужно минимум 150`);
}

if (warn.length) console.log(`⚠️  Предупреждений: ${warn.length} (пересечения слов между темами допустимы)`);
if (errors.length) {
  console.error('❌ Ошибки в данных:\n' + errors.map((e) => ' • ' + e).join('\n'));
  process.exit(1);
}
console.log(`✅ Данные в порядке: фильмов ${movies.length}, анекдотов ${jokes.length}`);
