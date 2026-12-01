import { Screen, EmptyState } from '@/shared/ui';

export default function HatGame() {
  return (
    <Screen title="Шляпа" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
