import { Screen, EmptyState } from '@/shared/ui';

export default function EmojiGame() {
  return (
    <Screen title="Эмодзи" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
