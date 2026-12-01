// Логика «Шляпы»: пары, очередь объясняющих, раунды.

export const HAT_ROUNDS = [
  { emoji: '🗣️', title: 'Раунд 1: Объясни словами', text: 'Объясняй как в Элиасе — без однокоренных слов.' },
  { emoji: '🤸', title: 'Раунд 2: Покажи жестами', text: 'Те же слова, но теперь только пантомима — ни звука.' },
  { emoji: '☝️', title: 'Раунд 3: Одним словом', text: 'Можно сказать ровно одно слово. Вы уже знаете все слова — вспоминайте ассоциации!' },
];

export interface Side {
  name: string;
  members: string[];
  score: number;
}

/** Разбить игроков на пары по порядку; нечётный последний присоединяется к последней паре. */
export function makePairs(players: string[]): Side[] {
  const sides: Side[] = [];
  for (let i = 0; i + 1 < players.length; i += 2) sides.push({ name: `${players[i]} и ${players[i + 1]}`, members: [players[i], players[i + 1]], score: 0 });
  if (players.length % 2 === 1) {
    const lastP = players[players.length - 1];
    if (sides.length) {
      const s = sides[sides.length - 1];
      s.members.push(lastP);
      s.name = s.members.join(', ');
    } else sides.push({ name: lastP, members: [lastP], score: 0 });
  }
  return sides;
}

export function soloSides(players: string[]): Side[] {
  return players.map((p) => ({ name: p, members: [p], score: 0 }));
}

/** Кто объясняет на ходу `turn`: стороны по кругу, внутри стороны — по очереди. */
export function hatExplainer(sides: Side[], turn: number): { side: number; explainer: string; guessers: string } {
  const side = turn % sides.length;
  const k = Math.floor(turn / sides.length);
  const m = sides[side].members;
  const explainer = m[k % m.length];
  const others = m.filter((x) => x !== explainer);
  return { side, explainer, guessers: others.length ? others.join(', ') : 'все остальные' };
}
