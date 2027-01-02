import { router } from 'expo-router';
import { PublicProfile } from '../../../src/profile/PublicProfile';
import { useSession } from '../../../src/session/SessionContext';
import { Screen } from '../../../src/ui/Screen';
import { Txt } from '../../../src/ui/Txt';

export default function Preview() {
  const { me } = useSession();
  return (
    <Screen title="Prévia do seu perfil" onBack={() => router.back()}>
      <PublicProfile id={me.id} />
      <Txt size="sm" muted>CPF, celular, e-mail e endereço nunca aparecem no seu perfil.</Txt>
    </Screen>
  );
}
