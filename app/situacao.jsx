import { useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { dateBr } from '../src/format';
import { useSession } from '../src/session/SessionContext';
import { DocumentsStep } from '../src/signup/steps/DocumentsStep';
import { useTheme } from '../src/theme/ThemeContext';
import { Button } from '../src/ui/Button';
import { Card } from '../src/ui/Card';
import { Notice } from '../src/ui/Notice';
import { Screen } from '../src/ui/Screen';
import { Txt } from '../src/ui/Txt';

// O que mostrar para cada situação. A conta encerrada vem antes, porque não volta; a suspensão vem
// antes dos documentos, porque enviar as fotos não libera a conta.
function describe({ status, rejectionReason, suspension }) {
  if (status === 'CLOSED') return { title: 'Esta conta foi encerrada', text: 'Não é mais possível contratar nem trabalhar com ela.' };
  if (suspension) {
    return {
      title: suspension.endsAt ? `Sua conta está suspensa até ${dateBr(suspension.endsAt)}` : 'Sua conta está suspensa',
      text: 'Enquanto estiver suspensa, você não pode contratar nem trabalhar pelo app.',
      reason: suspension.reason,
      canCheck: true,
    };
  }
  if (status === 'REJECTED') {
    return { title: 'Seu cadastro foi devolvido', text: 'Corrija o que a equipe pediu e envie as fotos de novo.', reason: rejectionReason, photos: 'again' };
  }
  return { title: 'Envie seu documento e sua selfie', photos: 'first' };
}

// A situação de quem ainda não pode, ou não pode mais, usar o app.
export default function Situation() {
  const { me, refreshMe, logout } = useSession();
  const { space } = useTheme();
  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [failure, setFailure] = useState(null);

  if (!me) return <Redirect href="/entrar" />;
  if (me.canUseApp) return <Redirect href="/" />;

  const { title, text, reason, photos, canCheck } = describe(me);

  async function check() {
    setChecking(true);
    setFailure(null);
    try {
      await refreshMe();
    } catch (error) {
      setFailure(error.message);
    } finally {
      setChecking(false);
    }
  }

  return (
    <Screen title="Bico Já">
      <View style={{ gap: space.e2 }}>
        <Txt accessibilityRole="header" bold size="xl">{title}</Txt>
        {text ? <Txt muted>{text}</Txt> : null}
      </View>
      {reason ? (
        <Card recessed style={{ gap: space.e1 }}>
          <Txt bold size="sm">Motivo</Txt>
          <Txt>{reason}</Txt>
        </Card>
      ) : null}
      {/* Com as duas fotos enviadas a conta é liberada, e a tela acima leva para o app. */}
      {photos === 'first' || resending ? <DocumentsStep /> : null}
      {photos === 'again' && !resending ? <Button onPress={() => setResending(true)}>Enviar de novo</Button> : null}
      {failure ? <Notice tone="er">{failure}</Notice> : null}
      {canCheck ? <Button loading={checking} onPress={check}>Conferir de novo</Button> : null}
      <Button variant="texto" onPress={logout}>Sair da conta</Button>
    </Screen>
  );
}
