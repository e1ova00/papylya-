import { Screen, EmptyState } from '@/shared/ui';

export default function JokesScreen() {
  return (
    <Screen title="Анекдоты" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
