import { act, renderHook, waitFor } from '@testing-library/react-native';
import { ApiProvider } from '../api/ApiContext';
import { ApiError } from '../api/ApiError';
import { getItem, setItem } from '../storage';
import { ModeProvider, useMode } from './ModeContext';
import { SessionProvider, useSession } from './SessionContext';
import { clearToken, getToken, notifyUnauthorized } from './token';

jest.mock('../storage', () => {
  const values = new Map();
  return {
    getItem: jest.fn(async (key) => values.get(key) ?? null),
    setItem: jest.fn(async (key, value) => (value == null ? values.delete(key) : values.set(key, value))),
  };
});

const TOKEN_KEY = 'bicoja.token';
const JOANA = { id: 'u1', name: 'Joana da Silva', canUseApp: true };

const fakeApi = (extra) => ({ login: jest.fn(async () => ({ token: 't1' })), me: jest.fn(async () => JOANA), ...extra });

async function open(api) {
  const wrapper = ({ children }) => (
    <ApiProvider api={api}>
      <SessionProvider>{children}</SessionProvider>
    </ApiProvider>
  );
  const { result } = await renderHook(() => useSession(), { wrapper });
  await waitFor(() => expect(result.current.loading).toBe(false));
  return result;
}

beforeEach(async () => {
  clearToken();
  await setItem('bicoja.modo', null);
});

test('login guarda o token no aparelho e logout apaga', async () => {
  const result = await open(fakeApi());
  expect(result.current.me).toBeNull();

  await act(() => result.current.login('joana@exemplo.com', 'senha'));
  expect(result.current).toMatchObject({ token: 't1', me: JOANA, expired: false });
  expect(await getItem(TOKEN_KEY)).toBe('t1');

  await act(() => result.current.logout());
  expect(result.current).toMatchObject({ token: null, me: null, expired: false });
  expect(await getItem(TOKEN_KEY)).toBeNull();
});

test('abre com a sessão guardada', async () => {
  await setItem(TOKEN_KEY, 't0');
  const result = await open(fakeApi());

  expect(result.current).toMatchObject({ token: 't0', me: JOANA });
});

test('401 encerra a sessão e marca como vencida', async () => {
  await setItem(TOKEN_KEY, 't0');
  const result = await open(fakeApi());

  await act(() => notifyUnauthorized());

  expect(result.current).toMatchObject({ token: null, me: null, expired: true });
  expect(getToken()).toBeNull();
});

test('servidor fora do ar ao abrir mantém o token e permite tentar de novo', async () => {
  await setItem(TOKEN_KEY, 't0');
  const me = jest.fn().mockRejectedValueOnce(new ApiError(0, 'Sem servidor')).mockResolvedValue(JOANA);
  const result = await open(fakeApi({ me }));
  expect(result.current).toMatchObject({ token: 't0', me: null, error: { status: 0 } });

  await act(() => result.current.refreshMe());

  expect(result.current).toMatchObject({ me: JOANA, error: null });
});

test('senha errada não abre sessão', async () => {
  const result = await open(fakeApi({ login: jest.fn().mockRejectedValue(new ApiError(401, 'E-mail ou senha incorretos')) }));

  await act(() => expect(result.current.login('a', 'b')).rejects.toMatchObject({ status: 401 }));

  expect(result.current).toMatchObject({ token: null, me: null, expired: false });
});

test('o modo começa em contratar e fica guardado no aparelho', async () => {
  const first = await renderHook(() => useMode(), { wrapper: ModeProvider });
  expect(first.result.current.mode).toBe('contratar');
  await act(() => first.result.current.setMode('trabalhar'));
  expect(first.result.current.mode).toBe('trabalhar');
  await first.unmount();

  const second = await renderHook(() => useMode(), { wrapper: ModeProvider });
  await waitFor(() => expect(second.result.current.mode).toBe('trabalhar'));
});
