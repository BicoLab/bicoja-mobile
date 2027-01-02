import { useWorkForm } from '../../profile/useWorkForm';
import { WorkFields } from '../../profile/WorkFields';
import { Button } from '../../ui/Button';

const HELP = 'Você recebe pedidos só dos serviços que marcar. Se quiser só contratar, toque em Continuar e marque depois no Perfil.';

// Etapa opcional: sem nenhum serviço marcado, só segue adiante.
export function WorkStep({ address, onDone }) {
  const form = useWorkForm({ address, onSaved: onDone });
  return (
    <>
      <WorkFields form={form} help={HELP} optional />
      <Button loading={form.saving} onPress={form.values.skills.length ? form.save : onDone}>Continuar</Button>
      {form.problem ? <Button variant="texto" disabled={form.saving} onPress={onDone}>Marcar depois, no Perfil</Button> : null}
    </>
  );
}
