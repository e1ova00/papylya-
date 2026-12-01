import { Screen, EmptyState } from '@/shared/ui';

export default function MovieList() {
  return (
    <Screen title="Список" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
