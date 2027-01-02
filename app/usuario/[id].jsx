import { router, useLocalSearchParams } from 'expo-router';
import { PublicProfile } from '../../src/profile/PublicProfile';
import { AccessGate } from '../../src/session/AccessGate';
import { Screen } from '../../src/ui/Screen';

// O perfil de outra pessoa, aberto pela candidatura, pelo pedido ou pela conversa.
export default function UserProfile() {
  const { id } = useLocalSearchParams();
  return (
    <AccessGate>
      <Screen title="Perfil" onBack={() => router.back()}>
        <PublicProfile id={id} />
      </Screen>
    </AccessGate>
  );
}
