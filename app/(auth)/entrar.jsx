import { useState } from 'react';
import { View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSession } from '../../src/session/SessionContext';
import { isValidEmail } from '../../src/signup/validate';
import { useTheme } from '../../src/theme/ThemeContext';
import { Button } from '../../src/ui/Button';
import { Field } from '../../src/ui/Field';
import { Notice } from '../../src/ui/Notice';
import { PasswordField } from '../../src/ui/PasswordField';
import { Screen } from '../../src/ui/Screen';
import { Txt } from '../../src/ui/Txt';

export default function SignIn() {
  const { me, expired, login } = useSession();
  const { colors, space } = useTheme();
  const params = useLocalSearchParams();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [forgot, setForgot] = useState(false);
  const [loading, setLoading] = useState(false);

  if (me) return <Redirect href="/" />;

  async function submit() {
    const found = {
      email: isValidEmail(email) ? undefined : 'Escreva um e-mail válido.',
      password: password ? undefined : 'Escreva sua senha.',
    };
    setErrors(found);
    setFailure(null);
    if (found.email || found.password) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (error) {
      setFailure(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: space.e2, paddingTop: space.e6 }}>
        <Txt bold size="lg" style={{ color: colors.acaoTx }}>Bico Já</Txt>
        <Txt accessibilityRole="header" bold size="x2">Entre na sua conta</Txt>
        <Txt muted>Use o e-mail e a senha do seu cadastro.</Txt>
      </View>
      {expired ? <Notice tone="at">Sua sessão terminou. Entre de novo.</Notice> : null}
      {params.criada ? <Notice tone="ok">Sua conta foi criada. Entre com seu e-mail e sua senha.</Notice> : null}
      <Field
        label="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        placeholder="seuemail@exemplo.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
      />
      <PasswordField label="Senha" autoComplete="current-password" value={password} onChangeText={setPassword} error={errors.password} />
      <Button variant="texto" block={false} onPress={() => setForgot(true)}>Esqueci a senha</Button>
      {forgot ? <Notice>Em breve você vai poder recuperar a senha por aqui.</Notice> : null}
      {failure ? <Notice tone="er">{failure}</Notice> : null}
      <Button loading={loading} onPress={submit}>Entrar</Button>
      <View style={{ gap: space.e3, borderTopWidth: 1, borderTopColor: colors.bordaSutil, paddingTop: space.e5 }}>
        <Txt muted>Ainda não tem conta? Com a mesma conta você contrata e trabalha.</Txt>
        <Button variant="secundario" onPress={() => router.push('/cadastro')}>Criar conta</Button>
      </View>
    </Screen>
  );
}
