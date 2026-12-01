import type { GameRecord } from '@/store/games';

export interface PlayerStat {
  name: string;
  games: number;
  wins: number;
  bestStreak: number;
  explained: number;
  skipped: number;
}

export interface TeamStat {
  name: string;
  games: number;
  wins: number;
  points: number;
}

export function computeStats(records: GameRecord[]) {
  const players = new Map<string, PlayerStat & { streak: number }>();
  const teams = new Map<string, TeamStat>();
  const chrono = [...records].sort((a, b) => a.at - b.at);
  const get = (n: string) => {
    if (!players.has(n)) players.set(n, { name: n, games: 0, wins: 0, bestStreak: 0, explained: 0, skipped: 0, streak: 0 });
    return players.get(n)!;
  };
  for (const r of chrono) {
    for (const side of r.sides) {
      const won = r.winner === side.name;
      const members = side.members.length ? side.members : [side.name];
      for (const m of members) {
        const p = get(m);
        p.games++;
        if (won) {
          p.wins++;
          p.streak++;
          p.bestStreak = Math.max(p.bestStreak, p.streak);
        } else p.streak = 0;
      }
      if (r.game === 'alias' || r.game === 'hat' || side.members.length > 1) {
        const t = teams.get(side.name) ?? { name: side.name, games: 0, wins: 0, points: 0 };
        t.games++;
        t.points += side.score;
        if (won) t.wins++;
        teams.set(side.name, t);
      }
    }
    for (const [name, s] of Object.entries(r.players ?? {})) {
      const p = get(name);
      p.explained += s.explained;
      p.skipped += s.skipped;
    }
  }
  const playerList = [...players.values()].map((p) => ({ name: p.name, games: p.games, wins: p.wins, bestStreak: p.bestStreak, explained: p.explained, skipped: p.skipped })).sort((a, b) => b.wins - a.wins || b.games - a.games);
  const teamList = [...teams.values()].sort((a, b) => b.wins - a.wins || b.points - a.points);
  return { players: playerList, teams: teamList };
}

export interface Title {
  emoji: string;
  title: string;
  who: string;
  why: string;
}

export function computeTitles(players: PlayerStat[]): Title[] {
  const t: Title[] = [];
  const best = (key: keyof PlayerStat, min = 1) => {
    const sorted = [...players].sort((a, b) => (b[key] as number) - (a[key] as number));
    return sorted[0] && (sorted[0][key] as number) >= min ? sorted[0] : null;
  };
  const champ = best('wins');
  if (champ) t.push({ emoji: '👑', title: 'Чемпион компании', who: champ.name, why: `${champ.wins} побед` });
  const exp = best('explained');
  if (exp) t.push({ emoji: '🗣️', title: 'Король объяснений', who: exp.name, why: `объяснил ${exp.explained} слов` });
  const skip = best('skipped');
  if (skip) t.push({ emoji: '🙈', title: 'Мастер пропусков', who: skip.name, why: `пропустил ${skip.skipped} слов` });
  const streak = best('bestStreak', 2);
  if (streak) t.push({ emoji: '🔥', title: 'Непобедимый', who: streak.name, why: `${streak.bestStreak} побед подряд` });
  const games = best('games', 3);
  if (games) t.push({ emoji: '🎲', title: 'Душа компании', who: games.name, why: `сыграл ${games.games} партий` });
  const unlucky = [...players].filter((p) => p.games >= 3 && p.wins === 0)[0];
  if (unlucky) t.push({ emoji: '🍀', title: 'Главное — участие', who: unlucky.name, why: `${unlucky.games} игр без побед, но с душой` });
  return t;
}
