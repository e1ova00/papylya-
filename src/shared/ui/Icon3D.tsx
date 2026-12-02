// Объёмные иконки Microsoft Fluent Emoji 3D (лицензия MIT), лежат локально в public/3d.
const MAP: Record<string, string> = {
  '🍿': 'popcorn', '🎲': 'dice', '🎡': 'wheel', '🥂': 'glasses', '🦫': 'beaver', '💞': 'hearts', '🗣️': 'speaking',
  '🐊': 'crocodile', '🎩': 'tophat', '🎬': 'clapper', '🏆': 'trophy', '🏡': 'house', '👨‍👩‍👧': 'house', '🍻': 'beers',
  '🛋️': 'couch', '😂': 'laugh', '🥹': 'cry', '⚡': 'bolt', '🤩': 'starstruck', '🪶': 'feather', '☕': 'coffee',
  '💘': 'cupid', '👻': 'ghost', '🧠': 'brain', '🎆': 'fireworks', '🏎️': 'car', '✨': 'sparkles', '📼': 'vhs',
  '🎄': 'tree', '🐿️': 'chipmunk', '🎁': 'gift', '🎵': 'music', '🎶': 'music', '⚙️': 'gear', '🎂': 'cake',
  '🎉': 'popper', '💍': 'ring', '🏠': 'house', '🍕': 'pizza', '🎖️': 'medal', '🌷': 'tulip', '🌅': 'sunrise',
  '🎤': 'mic', '❤️': 'heart', '✅': 'check', '🐶': 'dog', '🐱': 'cat', '🔎': 'mag', '🎈': 'balloon', '👑': 'crown',
  '🔥': 'fire', '🌙': 'moon', '🎥': 'camera', '🎟️': 'ticket', '📖': 'book', '🐻': 'bear', '🦊': 'fox', '🐼': 'panda',
  '🦁': 'lion', '🦉': 'owl', '🐸': 'frog', '🐙': 'octopus', '🦄': 'unicorn', '🐝': 'honeybee', '🐺': 'wolf',
  '⛽': 'fuel', '🪖': 'helmet', '🌍': 'sparkles', '☭': 'star', '🥒': 'cucumber', '🤬': 'swear', '🌟': 'star', '🕵️': 'detective',
  '🐎': 'horse', '👵': 'oldwoman', '⛺': 'tent', '🩺': 'stethoscope', '🎓': 'cap', '💻': 'laptop', '💼': 'office', '🚓': 'police',
  '🦆': 'duck', '💰': 'money', '🏫': 'school', '👦': 'boy', '🌀': 'cyclone', '💎': 'gem', '🧸': 'teddy', '💖': 'sparkheart', '🧓': 'oldwoman',
  '🎸': 'guitar', '⚽': 'soccer', '🎣': 'fishing', '🚀': 'rocket', '🌻': 'sunflower', '🍉': 'watermelon', '📱': 'phone',
};

export function has3D(emoji: string): boolean {
  return emoji in MAP;
}

/** Объёмная иконка по эмодзи; если 3D-версии нет — обычный эмодзи того же размера. */
export function Icon3D({ e, size = 48, className = '' }: { e: string; size?: number; className?: string }) {
  const name = MAP[e];
  if (!name) {
    return (
      <span className={`icon3d icon3d--emoji ${className}`} style={{ fontSize: size * 0.82, width: size, height: size }} aria-hidden>
        {e}
      </span>
    );
  }
  return <img className={`icon3d ${className}`} src={`${import.meta.env.BASE_URL}3d/${name}.webp`} width={size} height={size} alt="" aria-hidden loading="lazy" decoding="async" draggable={false} />;
}
