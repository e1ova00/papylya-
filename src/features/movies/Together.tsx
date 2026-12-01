import { Screen, EmptyState } from '@/shared/ui';

export default function Together() {
  return (
    <Screen title="Выбираем вместе" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
