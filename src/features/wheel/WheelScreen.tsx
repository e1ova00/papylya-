import { Screen, EmptyState } from '@/shared/ui';

export default function WheelScreen() {
  return (
    <Screen title="Колесо" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
