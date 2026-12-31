import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import SignIn from '../../app/(auth)/entrar';
import { ApiProvider } from '../api/ApiContext';
import { ApiError } from '../api/ApiError';
import { SessionProvider } from '../session/SessionContext';
import { clearToken, notifyUnauthorized } from '../session/token';

jest.mock('../storage', () => ({ getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}) }));
jest.mock('expo-router', () => {
  const { Text } = require('react-native');
  return {
    router: { push: jest.fn() },
    useLocalSearchParams: jest.fn(),
    Redirect: ({ href }) => <Text>{`vai para ${href}`}</Text>,
  };
});

async function open({ login = jest.fn(async () => ({ token: 't1' })), params = {} } = {}) {
  useLocalSearchParams.mockReturnValue(params);
  const api = { login, me: jest.fn(async () => ({ id: 'u1', name: 'Joana da Silva' })) };
  await render(
    <ApiProvider api={api}>
      <SessionProvider><SignIn /></SessionProvider>
    </ApiProvider>,
  );
  return api;
}
const press = (name) => fireEvent.press(screen.getByRole('button', { name }));

async function signIn() {
  await fireEvent.changeText(screen.getByLabelText('E-mail'), ' joana@bicoja.dev ');
  await fireEvent.changeText(screen.getByLabelText('Senha'), 'senha-demo-123');
  await press('Entrar');
}

beforeEach(() => clearToken());

test('signIn_goesToTheStart', async () => {
  const api = await open();
  await signIn();

  expect(api.login).toHaveBeenCalledWith('joana@bicoja.dev', 'senha-demo-123');
  expect(await screen.findByText('vai para /')).toBeOnTheScreen();
});

test('wrongPassword_showsServerMessage', async () => {
  await open({ login: jest.fn().mockRejectedValue(new ApiError(401, 'E-mail ou senha incorretos')) });
  await signIn();

  expect(await screen.findByText('E-mail ou senha incorretos')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
});

test('emptyFields_doNotCallTheServer', async () => {
  const api = await open();
  await press('Entrar');

  expect(screen.getByText('Escreva um e-mail válido.')).toBeOnTheScreen();
  expect(screen.getByText('Escreva sua senha.')).toBeOnTheScreen();
  expect(api.login).not.toHaveBeenCalled();
});

test('showPassword_togglesTheField', async () => {
  await open();
  expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(true);
  await press('Mostrar senha');
  expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(false);
  await press('Esconder senha');
  expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(true);
});

test('forgotPassword_showsComingSoon_andCreateAccountOpensSignUp', async () => {
  await open();
  await press('Esqueci a senha');
  expect(screen.getByText(/Em breve/)).toBeOnTheScreen();
  await press('Criar conta');
  expect(router.push).toHaveBeenCalledWith('/cadastro');
});

test('expiredSession_showsNotice', async () => {
  await open();
  await act(() => notifyUnauthorized());

  expect(screen.getByText('Sua sessão terminou. Entre de novo.')).toBeOnTheScreen();
});

test('accountJustCreated_showsNoticeWithTheEmail', async () => {
  await open({ params: { criada: '1', email: 'ana@exemplo.com' } });

  expect(screen.getByText('Sua conta foi criada. Entre com seu e-mail e sua senha.')).toBeOnTheScreen();
  expect(screen.getByLabelText('E-mail')).toHaveDisplayValue('ana@exemplo.com');
});
