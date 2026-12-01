// Чистая логика Элиаса: подсчёт очков и определение победителя (покрыта тестами).

export type WordResult = 'guessed' | 'skipped';

export interface RoundWord {
  word: string;
  result: WordResult;
}

export interface LastWord {
  word: string;
  /** Индекс команды, которая угадала последнее слово, или null — никто */
  team: number | null;
}

export interface AliasTeam {
  name: string;
  color: string;
  members: string[];
  score: number;
}

/** Очки за раунд для объясняющей команды (без последнего слова). */
export function roundDelta(words: RoundWord[], skipPenalty: boolean): number {
  let d = 0;
  for (const w of words) {
    if (w.result === 'guessed') d += 1;
    else if (skipPenalty) d -= 1;
  }
  return d;
}

/** Применить итоги раунда к командам. Последнее слово может угадать любая команда (+1 ей). */
export function applyRound(teams: AliasTeam[], current: number, words: RoundWord[], last: LastWord | null, skipPenalty: boolean): AliasTeam[] {
  const next = teams.map((t) => ({ ...t }));
  next[current].score += roundDelta(words, skipPenalty);
  if (last && last.team !== null && next[last.team]) next[last.team].score += 1;
  return next;
}

/**
 * Победитель определяется после полного круга (все команды сыграли одинаковое число раундов):
 * если кто-то набрал ≥ target и у него единоличный максимум — он победил. Ничья — играем дальше.
 */
export function findWinner(teams: AliasTeam[], target: number, roundsPlayed: number): number | null {
  if (roundsPlayed % teams.length !== 0) return null;
  const max = Math.max(...teams.map((t) => t.score));
  if (max < target) return null;
  const leaders = teams.map((t, i) => (t.score === max ? i : -1)).filter((i) => i >= 0);
  return leaders.length === 1 ? leaders[0] : null;
}

/** Кто объясняет в этом раунде: команды по кругу, внутри команды — игроки по кругу. */
export function explainerFor(teams: AliasTeam[], round: number): { team: number; player: string | null } {
  const team = round % teams.length;
  const turnInTeam = Math.floor(round / teams.length);
  const m = teams[team].members;
  return { team, player: m.length ? m[turnInTeam % m.length] : null };
}
