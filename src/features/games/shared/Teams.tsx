import { Plus, X } from 'lucide-react';
import { Chip, IconButton } from '@/shared/ui';

export interface TeamDraft {
  name: string;
  color: string;
  members: string;
}

export const TEAM_COLORS = ['#FF8A3D', '#9B7BFF', '#45D6C4', '#FF6B8B', '#FFD36B', '#3D5AFE'];
export const TEAM_NAMES = ['Огурчики', 'Помидорки', 'Газовики', 'Маркшейдеры', 'Дембеля', 'Пельмешки', 'Бобры', 'Тёщины блины', 'Ракеты', 'Котлеты'];

export function defaultTeams(n = 2): TeamDraft[] {
  return Array.from({ length: n }, (_, i) => ({ name: TEAM_NAMES[i], color: TEAM_COLORS[i], members: '' }));
}

export function parseMembers(s: string): string[] {
  return s
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export function TeamsEditor({ teams, onChange, max = 6, membersHint = 'Игроки через запятую (необязательно)' }: { teams: TeamDraft[]; onChange: (t: TeamDraft[]) => void; max?: number; membersHint?: string }) {
  const set = (i: number, patch: Partial<TeamDraft>) => onChange(teams.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  return (
    <div className="stack">
      {teams.map((t, i) => (
        <div key={i} className="card team-card" style={{ '--c': t.color } as Style}>
          <div className="row">
            <span className="team-dot" />
            <input className="input flex-1" value={t.name} maxLength={18} onChange={(e) => set(i, { name: e.target.value })} aria-label={`Название команды ${i + 1}`} />
            {teams.length > 2 && <IconButton label="Удалить команду" icon={<X size={18} />} onClick={() => onChange(teams.filter((_, j) => j !== i))} />}
          </div>
          <input className="input mt-2" value={t.members} placeholder={membersHint} onChange={(e) => set(i, { members: e.target.value })} aria-label={`Игроки команды ${t.name}`} />
        </div>
      ))}
      {teams.length < max && (
        <div>
          <Chip
            onClick={() => {
              const used = new Set(teams.map((t) => t.name));
              const name = TEAM_NAMES.find((n) => !used.has(n)) ?? `Команда ${teams.length + 1}`;
              onChange([...teams, { name, color: TEAM_COLORS[teams.length % TEAM_COLORS.length], members: '' }]);
            }}
          >
            <Plus size={16} /> Ещё команда
          </Chip>
        </div>
      )}
    </div>
  );
}
