import { motion } from 'framer-motion';
import { Card, Label, Screen } from '@/shared/ui';
import { MOVIES } from '@/features/movies/data';
import { JOKES } from '@/features/jokes/data';
import { TOPICS } from '@/features/games/words';
import { fragmentCount } from '@/features/toasts/engine';
import emoji from '@/data/emoji.json';
import { GiftBox } from '@/features/onboarding/GiftBox';

export default function AboutScreen() {
  const words = TOPICS.reduce((s, t) => s + t.words.length, 0);
  const stats = [
    { n: MOVIES.length, l: 'фильмов с описанием вайба' },
    { n: JOKES.length, l: 'анекдотов' },
    { n: words, l: 'слов для Элиаса' },
    { n: emoji.length, l: 'эмодзи-загадок' },
    { n: fragmentCount(), l: 'фрагментов для тостов' },
  ];
  return (
    <Screen back title="О приложении" glow="party">
      <div className="about-hero">
        <GiftBox open size={160} />
        <motion.h1 className="hero-title balance center" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          Сделано с любовью для папы ❤️
        </motion.h1>
        <p className="t-body c-2 center">Папуля, с днём рождения! Пусть каждый вечер будет с хорошим кино, смешным анекдотом и любимой компанией.</p>
        <p className="t-small c-3 center">(Папуля — Иванов Алексей Николаевич)</p>
      </div>
      <div className="grid-2 section">
        {stats.map((s) => (
          <Card key={s.l} className="stat-card">
            <span className="t-h1">{s.n}</span>
            <span className="t-small c-2">{s.l}</span>
          </Card>
        ))}
        <Card className="stat-card">
          <span className="t-h1">∞</span>
          <span className="t-small c-2">любви</span>
        </Card>
      </div>
      <Card className="section">
        <Label>Как это сделано</Label>
        <p className="t-small c-2 mt-2 pretty">
          Приложение работает без серверов и без интернета: все фильмы, анекдоты, слова и тосты лежат внутри. Постеры подгружаются из Википедии, когда есть сеть. Профили и
          избранное хранятся только на этом телефоне.
        </p>
      </Card>
    </Screen>
  );
}
