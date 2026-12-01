import { Screen, EmptyState } from '@/shared/ui';

export default function InstallScreen() {
  return (
    <Screen title="Установка" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
