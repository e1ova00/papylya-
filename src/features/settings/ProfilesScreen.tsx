import { Screen, EmptyState } from '@/shared/ui';

export default function ProfilesScreen() {
  return (
    <Screen title="Профили" back>
      <EmptyState emoji="🛠️" title="Скоро здесь будет красиво" hint="Раздел в разработке" />
    </Screen>
  );
}
