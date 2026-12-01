import { Heart, Pause, Share2, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useApp, useProfileData, toggleInList } from '@/store/app';
import { shareText } from '@/shared/lib/share';
import { useSpeaker } from '@/shared/lib/useSpeaker';
import { VOICES } from '@/shared/lib/speech';
import { Button, IconButton, Label, showToast } from '@/shared/ui';
import { JOKE_TOPICS, TOPIC_EMOJI, type Joke } from './data';

export function JokeCard({ joke, label, footer, large }: { joke: Joke; label?: ReactNode; footer?: ReactNode; large?: boolean }) {
  const data = useProfileData();
  const updateData = useApp((s) => s.updateData);
  const { speakingId, toggle, voice } = useSpeaker();
  const fav = data.favJokes.includes(joke.id);
  const speaking = speakingId === joke.id;
  const v = VOICES.find((x) => x.id === voice)!;

  return (
    <motion.article
      layout
      className={`card glow-card joke-card ${large ? 'card--lg' : ''}`}
      style={{ '--glow': 'var(--glow-jokes)' } as Style}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      <div className="row row--between">
        <Label>{label ?? `${TOPIC_EMOJI[joke.topic] ?? '😂'} ${JOKE_TOPICS[joke.topic] ?? ''}`}</Label>
        {joke.level === 'adult' && <span className="badge">16+</span>}
      </div>
      <p className="joke-card__text pretty">{joke.text}</p>
      <div className="joke-card__actions">
        <Button variant={speaking ? 'secondary' : 'outline'} color="var(--glow-jokes)" icon={speaking ? <Pause size={18} /> : <Volume2 size={18} />} onClick={() => toggle(joke.id, joke.text)}>
          {speaking ? 'Стоп' : `Озвучить ${v.emoji}`}
        </Button>
        <div className="row">
          <IconButton
            label={fav ? 'Убрать из избранного' : 'В избранное'}
            active={fav}
            icon={<Heart size={20} fill={fav ? 'currentColor' : 'none'} />}
            onClick={() => updateData((d) => ({ ...d, favJokes: toggleInList(d.favJokes, joke.id) }))}
          />
          <IconButton
            label="Поделиться"
            icon={<Share2 size={20} />}
            onClick={async () => {
              const r = await shareText(`${joke.text}\n\n— из приложения «Папуля»`);
              if (r === 'copied') showToast('Скопировано — можно вставить в чат');
            }}
          />
        </div>
      </div>
      {footer}
    </motion.article>
  );
}
