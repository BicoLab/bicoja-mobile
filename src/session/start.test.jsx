import { fireEvent, render, screen } from '@testing-library/react-native';
import Start from '../../app/index';
import { ApiProvider } from '../api/ApiContext';
import { ApiError } from '../api/ApiError';
import { getItem } from '../storage';
import { ModeProvider } from './ModeContext';
import { SessionProvider } from './SessionContext';
import { clearToken } from './token';

jest.mock('../storage', () => ({ getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}) }));
jest.mock('expo-router', () => {
  const { Text } = require('react-native');
  return { Redirect: ({ href }) => <Text>{`vai para ${href}`}</Text> };
});

const JOANA = { id: 'u1', name: 'Joana da Silva', canUseApp: true };

async function open({ token, me }) {
  clearToken();
  getItem.mockImplementation(async (key) => (key === 'bicoja.token' ? token : null));
  await render(
    <ApiProvider api={{ me }}>
      <SessionProvider><ModeProvider><Start /></ModeProvider></SessionProvider>
    </ApiProvider>,
  );
}
const press = (name) => fireEvent.press(screen.getByRole('button', { name }));

test('withoutSession_goesToSignIn', async () => {
  await open({ token: null, me: jest.fn() });
  expect(await screen.findByText('vai para /entrar')).toBeOnTheScreen();
});

test('signOut_goesToSignIn', async () => {
  await open({ token: 't0', me: jest.fn(async () => JOANA) });
  expect(await screen.findByText('Olá, Joana')).toBeOnTheScreen();
  await press('Sair da conta');
  expect(screen.getByText('vai para /entrar')).toBeOnTheScreen();
});

test('offline_showsRetry', async () => {
  await open({ token: 't0', me: jest.fn().mockRejectedValueOnce(new ApiError(0, 'Sem servidor')).mockResolvedValue(JOANA) });
  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  await press('Tentar de novo');
  expect(await screen.findByText('Olá, Joana')).toBeOnTheScreen();
});

test('withoutAccess_goesToTheSituation', async () => {
  await open({ token: 't0', me: jest.fn(async () => ({ ...JOANA, status: 'REJECTED', canUseApp: false })) });
  expect(await screen.findByText('vai para /situacao')).toBeOnTheScreen();
});
