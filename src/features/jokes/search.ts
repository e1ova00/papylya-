// Поиск анекдотов по описанию и ассоциациям без нейросети.
import { normalize, stem } from '@/shared/lib/text';
import { JOKES, JOKE_TOPICS, type Joke } from './data';

/** Ассоциации: слово/корень из запроса → темы и теги. */
const ASSOCIATIONS: Array<{ w: string[]; topics?: string[]; tags?: string[] }> = [
  { w: ['жена', 'муж', 'супруг', 'брак', 'свадьб', 'семь', 'семейн', 'годовщин', 'развод', 'ссор'], topics: ['semya', 'tesha'], tags: ['жена', 'муж'] },
  { w: ['теща', 'тёща', 'зять', 'тесть', 'свекров'], topics: ['tesha'], tags: ['тёща'] },
  { w: ['рыбалк', 'рыб', 'удочк', 'клев', 'клюет', 'щук', 'карп', 'сом', 'червяк', 'поплавок', 'лунк'], topics: ['rybalka'], tags: ['рыбалка'] },
  { w: ['арми', 'солдат', 'служб', 'прапорщик', 'сержант', 'дембел', 'казарм', 'наряд', 'присяг', 'генерал', 'старшин', 'офицер', 'военн'], topics: ['armiya'], tags: ['армия'] },
  { w: ['дач', 'огород', 'грядк', 'картошк', 'помидор', 'кабачк', 'теплиц', 'шашлык', 'бан', 'урожа', 'сосед', 'забор'], topics: ['dacha'], tags: ['дача'] },
  { w: ['врач', 'доктор', 'больниц', 'поликлиник', 'таблетк', 'лечен', 'стоматолог', 'зуб', 'анализ', 'хирург', 'пациент', 'болезн', 'медсестр'], topics: ['vrachi'], tags: ['врачи'] },
  { w: ['студент', 'экзамен', 'сесси', 'зачет', 'профессор', 'общежит', 'стипенди', 'лекци', 'универ', 'институт', 'диплом'], topics: ['studenty'], tags: ['студенты'] },
  { w: ['программист', 'компьютер', 'код', 'айти', 'it', 'баг', 'интернет', 'ноутбук', 'пароль', 'сайт', 'хакер'], topics: ['programmisty'], tags: ['программисты'] },
  { w: ['ссср', 'советск', 'дефицит', 'очеред', 'колбас', 'жигул', 'пионер', 'колхоз', 'субботник', 'хрущевк', 'авоськ', 'брежнев'], topics: ['sovetskie'], tags: ['советские'] },
  { w: ['животн', 'кот', 'кошк', 'собак', 'пес', 'медвед', 'заяц', 'волк', 'лис', 'попуга', 'слон', 'ежик', 'зверь', 'звер', 'черепах', 'хомяк'], topics: ['zhivotnye'], tags: ['животные'] },
  { w: ['штирлиц', 'мюллер', 'разведчик', 'шпион', 'гестапо', 'шифровк', 'борман'], topics: ['shtirlitz'], tags: ['штирлиц'] },
  { w: ['вовочк', 'школьник', 'хулиган', 'двоечник'], topics: ['vovochka'], tags: ['вовочка'] },
  { w: ['чапаев', 'петьк', 'анк', 'василий иваныч', 'гражданск'], topics: ['chapaev'], tags: ['чапаев'] },
  { w: ['абсурд', 'странн', 'бред', 'сюр', 'нелеп'], topics: ['absurd'], tags: ['абсурд'] },
  { w: ['работ', 'начальник', 'офис', 'шеф', 'директор', 'зарплат', 'премия', 'совещан', 'коллег', 'отпуск', 'понедельник', 'бухгалтер'], topics: ['rabota'], tags: ['работа'] },
  { w: ['гаи', 'гаишник', 'дпс', 'инспектор', 'машин', 'водител', 'права', 'штраф', 'светофор', 'дорог', 'пробк', 'парковк', 'автомобил', 'такси'], topics: ['gai'], tags: ['гаи'] },
  { w: ['охот', 'охотник', 'ружь', 'утк', 'кабан', 'лос', 'егер', 'дичь'], topics: ['ohota'], tags: ['охота'] },
  { w: ['новый русский', 'новые русские', 'мерседес', 'богач', 'олигарх', 'малиновый пиджак', '90 е', 'девяност', 'деньг', 'бизнес'], topics: ['novye-russkie'], tags: ['новые русские'] },
  { w: ['бабушк', 'дедушк', 'дед', 'бабк', 'пенси', 'пенсионер', 'стари', 'внук', 'внучк'], topics: ['pensionery'], tags: ['пенсионеры'] },
  { w: ['школ', 'учител', 'урок', 'класс', 'дневник', 'домашн', 'контрольн', 'оценк', 'двойк', 'пятерк'], topics: ['shkola', 'vovochka'], tags: ['школа'] },
  { w: ['ребен', 'дети', 'детск', 'сын', 'доч', 'малыш'], topics: ['semya', 'vovochka', 'shkola'], tags: ['дети'] },
  { w: ['водк', 'выпил', 'пьян', 'пиво', 'самогон', 'застоль', 'тост'], tags: ['водка', 'самогон'] },
  { w: ['новый год', 'новогод', 'елк', 'дед мороз', 'праздник'], tags: ['новый год', 'ёлка'] },
  { w: ['еда', 'пирож', 'блин', 'каш', 'торт', 'обед', 'ужин', 'кухн', 'готов'], tags: ['пирожки', 'блины', 'каша', 'торт', 'кухня', 'обед'] },
];

export interface JokeSearchResult {
  joke: Joke;
  score: number;
}

export interface JokeSearchHints {
  topics: string[];
  tags: string[];
}

export function analyzeQuery(q: string): JokeSearchHints {
  const norm = normalize(q);
  const words = norm.split(' ').filter(Boolean);
  const topics = new Set<string>();
  const tags = new Set<string>();
  for (const a of ASSOCIATIONS) {
    const hit = a.w.some((w) => (w.includes(' ') ? norm.includes(w) : words.some((x) => x.startsWith(w) || stem(x) === stem(w))));
    if (hit) {
      a.topics?.forEach((t) => topics.add(t));
      a.tags?.forEach((t) => tags.add(t));
    }
  }
  // Прямое упоминание темы по названию
  for (const [id, label] of Object.entries(JOKE_TOPICS)) {
    if (norm.includes(normalize(label))) topics.add(id);
  }
  return { topics: [...topics], tags: [...tags] };
}

const STOP = new Set(['про', 'как', 'что', 'это', 'анекдот', 'анекдоты', 'хочу', 'расскажи', 'смешной', 'где', 'когда', 'потом', 'там', 'был', 'была', 'пошел', 'пошёл', 'мужик', 'один', 'одна', 'чтобы', 'который', 'его', 'она', 'они']);

export function searchJokes(q: string, pool: Joke[] = JOKES): JokeSearchResult[] {
  const hints = analyzeQuery(q);
  const qStems = normalize(q)
    .split(' ')
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map(stem);
  if (!qStems.length && !hints.topics.length) return [];
  const results: JokeSearchResult[] = [];
  for (const j of pool) {
    let score = 0;
    if (hints.topics.includes(j.topic)) score += 3;
    const jt = j.tags.map((t) => normalize(t));
    for (const t of hints.tags) if (jt.includes(normalize(t))) score += 2;
    const textStems = new Set(normalize(j.text).split(' ').map(stem));
    const tagStems = new Set(jt.flatMap((t) => t.split(' ')).map(stem));
    for (const s of qStems) {
      if (tagStems.has(s)) score += 1.5;
      else if (textStems.has(s)) score += 0.8;
    }
    if (score > 0) results.push({ joke: j, score });
  }
  results.sort((a, b) => b.score - a.score);
  return results;
}
