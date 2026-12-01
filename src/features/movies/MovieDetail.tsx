import { Screen, EmptyState } from '@/shared/ui';

export default function MovieDetail() {
  return (
    <Screen title="Фильм" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
