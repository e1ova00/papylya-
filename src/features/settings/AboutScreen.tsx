import { Screen, EmptyState } from '@/shared/ui';

export default function AboutScreen() {
  return (
    <Screen title="О приложении" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
