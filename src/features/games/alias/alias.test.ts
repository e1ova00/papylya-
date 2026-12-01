import { describe, expect, it } from 'vitest';
import { applyRound, explainerFor, findWinner, roundDelta, type AliasTeam } from './logic';

const teams = (): AliasTeam[] => [
  { name: 'A', color: '#f00', members: ['Маша', 'Петя'], score: 0 },
  { name: 'B', color: '#0f0', members: [], score: 0 },
];

describe('Элиас: очки', () => {
  it('угадано +1, пропуск −1 со штрафом', () => {
    const w = [
      { word: 'a', result: 'guessed' as const },
      { word: 'b', result: 'guessed' as const },
      { word: 'c', result: 'skipped' as const },
    ];
    expect(roundDelta(w, true)).toBe(1);
    expect(roundDelta(w, false)).toBe(2);
  });

  it('последнее слово получает угадавшая команда, даже чужая', () => {
    const t = applyRound(teams(), 0, [{ word: 'x', result: 'guessed' }], { word: 'y', team: 1 }, true);
    expect(t[0].score).toBe(1);
    expect(t[1].score).toBe(1);
  });

  it('последнее слово никто не угадал — никому', () => {
    const t = applyRound(teams(), 0, [], { word: 'y', team: null }, true);
    expect(t.map((x) => x.score)).toEqual([0, 0]);
  });

  it('счёт может уйти в минус', () => {
    const t = applyRound(teams(), 1, [{ word: 'a', result: 'skipped' }, { word: 'b', result: 'skipped' }], null, true);
    expect(t[1].score).toBe(-2);
  });
});

describe('Элиас: победа', () => {
  it('нет победителя до конца круга', () => {
    const t = teams();
    t[0].score = 30;
    expect(findWinner(t, 30, 1)).toBeNull();
    expect(findWinner(t, 30, 2)).toBe(0);
  });

  it('ничья на финише — играем дальше', () => {
    const t = teams();
    t[0].score = 31;
    t[1].score = 31;
    expect(findWinner(t, 30, 4)).toBeNull();
  });

  it('объясняющие чередуются внутри команды', () => {
    const t = teams();
    expect(explainerFor(t, 0)).toEqual({ team: 0, player: 'Маша' });
    expect(explainerFor(t, 1)).toEqual({ team: 1, player: null });
    expect(explainerFor(t, 2)).toEqual({ team: 0, player: 'Петя' });
  });
});
