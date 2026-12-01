
export type GameTag = 'pair' | 'family' | 'friends' | 'kids' | 'adult';

export interface GameMeta {
  id: 'alias' | 'crocodile' | 'hat' | 'emoji';
  title: string;
  subtitle: string;
  emoji: string;
  glow: string;
  route: string;
  tags: GameTag[];
  minPlayers: number;
  maxPlayers: number;
  minutes: string;
}

export const GAMES: GameMeta[] = [
  {
    id: 'alias',
    title: 'Элиас',
    subtitle: 'Объясняй слова команде, не называя их',
    emoji: '🗣️',
    glow: '#9B7BFF',
    route: '/games/alias',
    tags: ['friends', 'family', 'adult'],
    minPlayers: 4,
    maxPlayers: 20,
    minutes: '20–60 мин',
  },
  {
    id: 'crocodile',
    title: 'Крокодил',
    subtitle: 'Покажи слово жестами — без звуков',
    emoji: '🐊',
    glow: '#3DDC97',
    route: '/games/crocodile',
    tags: ['family', 'kids', 'friends', 'pair'],
    minPlayers: 2,
    maxPlayers: 20,
    minutes: '15–40 мин',
  },
  {
    id: 'hat',
    title: 'Шляпа',
    subtitle: 'Три раунда: словами, жестами, одним словом',
    emoji: '🎩',
    glow: '#FF8A3D',
    route: '/games/hat',
    tags: ['friends', 'family', 'pair'],
    minPlayers: 4,
    maxPlayers: 16,
    minutes: '30–60 мин',
  },
  {
    id: 'emoji',
    title: 'Угадай фильм по эмодзи',
    subtitle: '🦁👑 → ? Соло или на скорость в компании',
    emoji: '🎬',
    glow: '#FFD36B',
    route: '/games/emoji',
    tags: ['family', 'kids', 'pair', 'friends'],
    minPlayers: 1,
    maxPlayers: 20,
    minutes: '5–30 мин',
  },
];

export const TAG_LABELS: Record<GameTag, string> = {
  pair: 'Для пары',
  family: 'Для семьи',
  friends: 'Для друзей',
  kids: 'С детьми',
  adult: '18+ темы',
};
