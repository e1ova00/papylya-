import { Screen, EmptyState } from '@/shared/ui';

export default function MoreScreen() {
  return (
    <Screen title="Ещё" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
