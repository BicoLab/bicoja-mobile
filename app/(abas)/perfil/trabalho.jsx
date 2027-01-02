import { router } from 'expo-router';
import { useApi } from '../../../src/api/ApiContext';
import { useAsync } from '../../../src/api/useAsync';
import { useWorkForm } from '../../../src/profile/useWorkForm';
import { WorkFields } from '../../../src/profile/WorkFields';
import { useSession } from '../../../src/session/SessionContext';
import { AsyncView } from '../../../src/ui/AsyncView';
import { Button } from '../../../src/ui/Button';
import { Screen } from '../../../src/ui/Screen';

// Salvar cria o perfil profissional, que é o que libera "Trabalhar".
export default function WorkSettings() {
  const api = useApi();
  const { me } = useSession();
  const state = useAsync(async () => ({ profile: me.canWork ? await api.professionalProfile() : null }), [api]);

  return (
    <Screen title="Trabalho" onBack={() => router.back()}>
      <AsyncView state={state} label="Carregando seu trabalho">
        {({ profile }) => <WorkForm profile={profile} address={me.address} />}
      </AsyncView>
    </Screen>
  );
}

function WorkForm({ profile, address }) {
  const form = useWorkForm({ profile, address, onSaved: () => router.back() });
  return (
    <>
      <WorkFields form={form} help="Você recebe pedidos só dos serviços que marcar." />
      <Button loading={form.saving} onPress={form.save}>Salvar</Button>
    </>
  );
}
