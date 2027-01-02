import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { AccessGate } from '../src/session/AccessGate';
import { useSession } from '../src/session/SessionContext';
import { Button } from '../src/ui/Button';
import { Notice } from '../src/ui/Notice';
import { Screen } from '../src/ui/Screen';

// Porta de entrada: confere a sessão guardada e se a conta pode usar o app, e então abre as abas.
export default function Start() {
  const { loading, error, refreshMe, logout } = useSession();
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    // Se falhar de novo, o aviso continua na tela.
    await refreshMe().catch(() => {});
    setRetrying(false);
  }

  if (loading) return <Screen><ActivityIndicator accessibilityLabel="Abrindo sua conta" /></Screen>;
  if (error) {
    return (
      <Screen title="Bico Já">
        <Notice tone="er">{error.message}</Notice>
        <Button loading={retrying} onPress={retry}>Tentar de novo</Button>
        <Button variant="texto" onPress={logout}>Sair da conta</Button>
      </Screen>
    );
  }
  return (
    <AccessGate>
      <Redirect href="/pedidos" />
    </AccessGate>
  );
}
