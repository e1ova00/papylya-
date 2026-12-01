import { Screen, EmptyState } from '@/shared/ui';

export default function CrocodileGame() {
  return (
    <Screen title="Крокодил" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
