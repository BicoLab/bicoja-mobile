import { EmptyState } from '../../../src/ui/EmptyState';
import { Screen } from '../../../src/ui/Screen';

// Provisória: a Tarefa 7 põe aqui os pedidos perto de você e os meus pedidos.
export default function Jobs() {
  return (
    <Screen title="Pedidos">
      <EmptyState icon="work">Os pedidos ainda não estão disponíveis nesta versão do app.</EmptyState>
    </Screen>
  );
}
