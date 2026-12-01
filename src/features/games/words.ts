import gas from '@/data/words/gas.json';
import army from '@/data/words/army.json';
import general from '@/data/words/general.json';
import mat from '@/data/words/mat.json';
import ussr from '@/data/words/ussr.json';
import feast from '@/data/words/feast.json';
import nineties from '@/data/words/90s.json';
import dacha from '@/data/words/dacha.json';
import crocodile from '@/data/crocodile.json';
import { shuffle } from '@/shared/lib/random';

export interface WordTopic {
  id: string;
  title: string;
  emoji: string;
  color: string;
  description?: string;
  adult?: boolean;
  words: string[];
}

export const TOPICS: WordTopic[] = [general, gas, army, ussr, dacha, nineties, feast, mat] as WordTopic[];
export const TOPIC_BY_ID: Record<string, WordTopic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export const CROC = crocodile as { easy: string[]; medium: string[]; hard: string[] };

/** Колода слов из выбранных тем без повторов. */
export function buildDeck(topicIds: string[]): string[] {
  const set = new Set<string>();
  for (const id of topicIds) for (const w of TOPIC_BY_ID[id]?.words ?? []) set.add(w);
  return shuffle([...set]);
}
