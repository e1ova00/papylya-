import { Screen, EmptyState } from '@/shared/ui';

export default function SettingsScreen() {
  return (
    <Screen title="Настройки" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
