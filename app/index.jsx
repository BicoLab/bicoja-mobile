import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useMode } from '../src/session/ModeContext';
import { useSession } from '../src/session/SessionContext';
import { Button } from '../src/ui/Button';
import { Notice } from '../src/ui/Notice';
import { Screen } from '../src/ui/Screen';
import { Txt } from '../src/ui/Txt';

// Porta de entrada: sem sessão, vai para a tela de entrar. As abas (Pedidos, Meus serviços,
// Mensagens e Perfil) entram nas próximas tarefas e substituem o conteúdo provisório.
export default function Start() {
  const { me, loading, error, refreshMe, logout } = useSession();
  const { mode } = useMode();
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
  if (!me) return <Redirect href="/entrar" />;

  return (
    <Screen title="Bico Já">
      <Txt accessibilityRole="header" bold size="x2">Olá, {me.name.split(' ')[0]}</Txt>
      <Txt muted>{mode === 'trabalhar' ? 'Você escolheu trabalhar.' : 'Você escolheu contratar.'} Os pedidos ainda não estão disponíveis nesta versão do app.</Txt>
      <Button variant="secundario" onPress={logout}>Sair da conta</Button>
    </Screen>
  );
}
