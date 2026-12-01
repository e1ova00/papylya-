import { Screen, EmptyState } from '@/shared/ui';

export default function MoviesScreen() {
  return (
    <Screen title="Фильмы" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
