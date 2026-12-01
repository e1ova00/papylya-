import { Screen, EmptyState } from '@/shared/ui';

export default function ToastsScreen() {
  return (
    <Screen title="Тосты" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
