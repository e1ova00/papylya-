import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';

export interface ScoreRow {
  name: string;
  color?: string;
  score: number;
  sub?: string;
}

export function Scoreboard({ rows, target, highlight }: { rows: ScoreRow[]; target?: number; highlight?: number }) {
  const max = Math.max(...rows.map((r) => r.score), 0);
  return (
    <div className="scoreboard">
      {rows.map((r, i) => {
        const pct = target ? Math.min(100, (Math.max(0, r.score) / target) * 100) : max ? (Math.max(0, r.score) / max) * 100 : 0;
        return (
          <motion.div
            key={r.name + i}
            layout
            className={`score-row ${highlight === i ? 'score-row--active' : ''}`}
            style={{ '--c': r.color ?? 'var(--accent)' } as Style}
          >
            <div className="score-row__fill" style={{ width: `${pct}%` }} />
            <span className="score-row__name">
              {r.score === max && max > 0 && <Crown size={16} />} {r.name}
              {r.sub && <span className="t-small c-3"> · {r.sub}</span>}
            </span>
            <span className="score-row__score">{r.score}</span>
          </motion.div>
        );
      })}
      {target && <p className="t-small c-3 mt-2">Играем до {target} очков</p>}
    </div>
  );
}
