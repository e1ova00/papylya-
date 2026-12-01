import { Screen, EmptyState } from '@/shared/ui';

export default function GamesHub() {
  return (
    <Screen title="Игры" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
