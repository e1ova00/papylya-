import { Screen, EmptyState } from '@/shared/ui';

export default function Champion() {
  return (
    <Screen title="Чемпион компании" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
