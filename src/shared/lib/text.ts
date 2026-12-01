// Нормализация русского текста для локального поиска без нейросетей.
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ENDINGS = [
  'иями', 'ями', 'ами', 'ией', 'ием', 'иям', 'иях', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими',
  'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ой', 'ей', 'ий', 'ый', 'ую', 'юю', 'ом', 'ем', 'ам', 'ям',
  'ах', 'ях', 'ов', 'ев', 'ия', 'ие', 'ть', 'ться', 'тся', 'ешь', 'ет', 'ют', 'ут', 'ит', 'ат', 'ят',
  'ла', 'ли', 'ло', 'ал', 'ял', 'ил', 'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й',
];

/** Очень простой «стеммер»: отрезает типичные окончания, оставляя корень ≥ 3 букв. */
export function stem(word: string): string {
  const w = normalize(word);
  if (w.length <= 3) return w;
  for (const e of ENDINGS) {
    if (w.endsWith(e) && w.length - e.length >= 3) return w.slice(0, -e.length);
  }
  return w;
}

export function tokens(s: string): string[] {
  return normalize(s).split(' ').filter(Boolean);
}

export function stems(s: string): string[] {
  return tokens(s).map(stem);
}

export function plural(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}
