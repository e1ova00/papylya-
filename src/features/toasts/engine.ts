// Комбинаторный генератор тостов без нейросетей.
// Банк фрагментов — src/data/toasts.json. Синтаксис шаблонов:
//   {name} — имя; {rel}, {rel_gen}, {rel_dat}, {rel_acc}, {rel_ins} — «кто он нам» в падежах; {Rel} — с большой буквы
//   [мужской|женский] — вариант по роду, например «дорог[ой|ая]», «был[|а]».
import bank from '@/data/toasts.json';

export type Gender = 'm' | 'f';
export type Occasion = 'birthday' | 'jubilee' | 'newyear' | 'wedding' | 'housewarming' | 'friday' | 'feb23' | 'mar8' | 'retirement';
export type ToastStyle = 'parable' | 'soviet' | 'army' | 'corporate' | 'philosophy' | 'poem';
export type ToastLength = 'short' | 'medium' | 'long';

export interface Relation {
  id: string;
  gender: Gender;
  nom: string;
  gen: string;
  dat: string;
  acc: string;
  ins: string;
}

export const RELATIONS: Relation[] = [
  { id: 'papa', gender: 'm', nom: 'папа', gen: 'папы', dat: 'папе', acc: 'папу', ins: 'папой' },
  { id: 'test', gender: 'm', nom: 'тесть', gen: 'тестя', dat: 'тестю', acc: 'тестя', ins: 'тестем' },
  { id: 'boss', gender: 'm', nom: 'начальник', gen: 'начальника', dat: 'начальнику', acc: 'начальника', ins: 'начальником' },
  { id: 'friend', gender: 'm', nom: 'друг', gen: 'друга', dat: 'другу', acc: 'друга', ins: 'другом' },
  { id: 'colleague-m', gender: 'm', nom: 'коллега', gen: 'коллеги', dat: 'коллеге', acc: 'коллегу', ins: 'коллегой' },
  { id: 'brother', gender: 'm', nom: 'брат', gen: 'брата', dat: 'брату', acc: 'брата', ins: 'братом' },
  { id: 'son', gender: 'm', nom: 'сын', gen: 'сына', dat: 'сыну', acc: 'сына', ins: 'сыном' },
  { id: 'husband', gender: 'm', nom: 'муж', gen: 'мужа', dat: 'мужу', acc: 'мужа', ins: 'мужем' },
  { id: 'grandpa', gender: 'm', nom: 'дедушка', gen: 'дедушки', dat: 'дедушке', acc: 'дедушку', ins: 'дедушкой' },
  { id: 'mama', gender: 'f', nom: 'мама', gen: 'мамы', dat: 'маме', acc: 'маму', ins: 'мамой' },
  { id: 'tesha', gender: 'f', nom: 'тёща', gen: 'тёщи', dat: 'тёще', acc: 'тёщу', ins: 'тёщей' },
  { id: 'boss-f', gender: 'f', nom: 'начальница', gen: 'начальницы', dat: 'начальнице', acc: 'начальницу', ins: 'начальницей' },
  { id: 'girlfriend', gender: 'f', nom: 'подруга', gen: 'подруги', dat: 'подруге', acc: 'подругу', ins: 'подругой' },
  { id: 'colleague-f', gender: 'f', nom: 'коллега', gen: 'коллеги', dat: 'коллеге', acc: 'коллегу', ins: 'коллегой' },
  { id: 'sister', gender: 'f', nom: 'сестра', gen: 'сестры', dat: 'сестре', acc: 'сестру', ins: 'сестрой' },
  { id: 'daughter', gender: 'f', nom: 'дочь', gen: 'дочери', dat: 'дочери', acc: 'дочь', ins: 'дочерью' },
  { id: 'wife', gender: 'f', nom: 'жена', gen: 'жены', dat: 'жене', acc: 'жену', ins: 'женой' },
  { id: 'grandma', gender: 'f', nom: 'бабушка', gen: 'бабушки', dat: 'бабушке', acc: 'бабушку', ins: 'бабушкой' },
];

export const STYLES: Array<{ id: ToastStyle; label: string; emoji: string }> = [
  { id: 'parable', label: 'Притча с моралью', emoji: '🏔️' },
  { id: 'soviet', label: 'Советский плакат', emoji: '☭' },
  { id: 'army', label: 'Армейский', emoji: '🪖' },
  { id: 'corporate', label: 'Ведущий корпоратива', emoji: '🎤' },
  { id: 'philosophy', label: 'Философский', emoji: '🤔' },
  { id: 'poem', label: 'Стихами', emoji: '📜' },
];

export interface ToastOptions {
  occasion: Occasion;
  name: string;
  gender: Gender;
  relationId: string;
  /** 1 — скромно … 5 — как тамада на большой свадьбе */
  pathos: number;
  /** 1–5 */
  cringe: number;
  length: ToastLength;
  style: ToastStyle;
  tesha: boolean;
  army: boolean;
  unexpected: boolean;
}

type Lvl = 'low' | 'mid' | 'high';
type Bank = typeof bank;
const B = bank as Bank & { occasions: Record<Occasion, { title: string; emoji: string; intros: string[] }> };

export const OCCASIONS = (Object.entries(B.occasions) as Array<[Occasion, { title: string; emoji: string }]>).map(([id, o]) => ({ id, title: o.title, emoji: o.emoji }));

/** Подсчёт фрагментов в банке — для экрана «о генераторе». */
export function fragmentCount(): number {
  const count = (v: unknown): number => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.values(v).reduce((s, x) => s + count(x), 0) : 0);
  return count(bank);
}

const lvl = (n: number): Lvl => (n <= 2 ? 'low' : n === 3 ? 'mid' : 'high');

/** Подстановка имени, падежей и вариантов по роду. */
export function render(tpl: string, o: { name: string; gender: Gender; rel: Relation }): string {
  const name = o.name.trim() || (o.gender === 'f' ? 'именинница' : 'именинник');
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  let s = tpl.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, m: string, f: string) => (o.gender === 'f' ? f : m));
  s = s
    .replace(/\{name\}/g, name)
    .replace(/\{Rel\}/g, cap(o.rel.nom))
    .replace(/\{rel\}/g, o.rel.nom)
    .replace(/\{rel_gen\}/g, o.rel.gen)
    .replace(/\{rel_dat\}/g, o.rel.dat)
    .replace(/\{rel_acc\}/g, o.rel.acc)
    .replace(/\{rel_ins\}/g, o.rel.ins);
  return s.replace(/ {2,}/g, ' ').trim();
}

// Чтобы повторы были редкими — помним недавно использованные фрагменты
const recent = new Map<string, number[]>();

function pickFrom(key: string, arr: string[], rnd: () => number): string {
  if (!arr.length) return '';
  const used = recent.get(key) ?? [];
  const free = arr.map((_, i) => i).filter((i) => !used.includes(i));
  const pool = free.length ? free : arr.map((_, i) => i);
  const idx = pool[Math.floor(rnd() * pool.length)];
  recent.set(key, [idx, ...used].slice(0, Math.max(1, Math.floor(arr.length * 0.7))));
  return arr[idx];
}

export interface GeneratedToast {
  text: string;
  parts: string[];
}

export function generateToast(opt: ToastOptions, rnd: () => number = Math.random): GeneratedToast {
  const rel = RELATIONS.find((r) => r.id === opt.relationId && r.gender === opt.gender) ?? RELATIONS.find((r) => r.gender === opt.gender)!;
  const P = lvl(opt.pathos);
  const ctx = { name: opt.name, gender: opt.gender, rel };
  const parts: string[] = [];
  const add = (s: string) => s && parts.push(s);
  const p = (key: string, arr: string[]) => pickFrom(key, arr, rnd);
  const occ = B.occasions[opt.occasion];
  const wishes = (B.wishes as Record<string, string[]>)[opt.occasion] ?? B.wishes.birthday;

  // 1. Зачин и обращение
  add(p('open-' + P, B.openings[P]));
  if (opt.length !== 'short' || opt.pathos >= 4) add(p('addr-' + P, B.address[P]));

  // 2. Повод
  if (opt.length !== 'short') add(p('occ-' + opt.occasion, occ.intros));

  // 3. Воспоминание (только длинный)
  if (opt.length === 'long') add(p('mem', B.memories));

  // 4. Основная история по стилю
  let storyHasDrink = false;
  if (opt.style === 'poem') {
    const poems = opt.occasion === 'birthday' || opt.occasion === 'jubilee' ? [...B.poems.birthday, ...B.poems.general] : B.poems.general;
    add(p('poem', poems));
  } else if (opt.length !== 'short' || rnd() < 0.5) {
    const story = p('story-' + opt.style, (B.stories as Record<string, string[]>)[opt.style]);
    storyHasDrink = /выпьем|выпить|до дна|по рюмкам/i.test(story);
    add(story);
  }

  // 5. Поворот и комплимент
  if (opt.length === 'long') {
    add(p('twist', B.twists));
    add(p('comp-' + P, B.compliments[P]));
  } else if (opt.length === 'medium' && rnd() < 0.6) add(p('comp-' + P, B.compliments[P]));
  else if (opt.length === 'short' && opt.style !== 'poem') add(p('comp-' + P, B.compliments[P]));

  // 6. Кринж: чем выше уровень, тем больше неловких шуток
  const cringeCount = opt.cringe <= 1 ? 0 : opt.cringe === 2 ? (rnd() < 0.5 ? 1 : 0) : opt.cringe - 2;
  for (let i = 0; i < Math.min(cringeCount, opt.length === 'short' ? 1 : 3); i++) add(p('cringe', B.cringe));
  if (opt.cringe >= 3 && (opt.occasion === 'birthday' || opt.occasion === 'jubilee')) add(p('age', B.ageJokes));

  // 7. Галочки-приколы
  if (opt.army) add(p('armyBits', B.armyBits));
  if (opt.tesha) add(p('tesha', B.tesha));

  // 8. Пожелания
  const nWishes = opt.length === 'short' ? 1 : opt.length === 'medium' ? 2 : 3;
  const ws: string[] = [];
  for (let i = 0; i < nWishes; i++) {
    const w = p('wish-' + opt.occasion, wishes);
    if (!ws.includes(w)) ws.push(w);
  }
  let wishText = ws.join(' ');
  if (P !== 'low' && opt.pathos >= 3) wishText += p('fill-' + P, B.fillers[P]);
  add(wishText);

  // 9. Концовка
  const closingLevel: Lvl = storyHasDrink && P !== 'high' ? 'low' : P;
  add(p('close-' + closingLevel, B.closings[closingLevel]));
  if (opt.unexpected) add(p('unexp', B.unexpected));

  const rendered = parts.map((x) => render(x, ctx)).filter(Boolean);
  let text = rendered.join('\n\n');
  if (opt.pathos === 5) text = text.replace(/!(\s|$)/g, '!!$1');
  return { text, parts: rendered };
}
