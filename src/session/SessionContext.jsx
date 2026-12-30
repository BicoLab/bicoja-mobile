import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useApi } from '../api/ApiContext';
import { clearToken, getToken, loadToken, onUnauthorized, saveToken } from './token';

const SIGNED_OUT = { token: null, me: null, loading: false, error: null, expired: false };

const SessionContext = createContext(null);

// `loading` e `error` são da conferência do token guardado, ao abrir o app. `expired` pede o aviso
// "Sua sessão terminou. Entre de novo." na tela de entrar.
export function SessionProvider({ children }) {
  const api = useApi();
  const [state, setState] = useState({ ...SIGNED_OUT, loading: true });

  const refreshMe = useCallback(async () => {
    const token = getToken();
    const me = await api.me();
    // Se a pessoa saiu enquanto a resposta vinha, ela não volta a entrar sozinha.
    if (token === getToken()) setState({ ...SIGNED_OUT, token, me });
    return me;
  }, [api]);

  useEffect(
    () =>
      onUnauthorized(() => {
        clearToken();
        setState({ ...SIGNED_OUT, expired: true });
      }),
    [],
  );

  useEffect(() => {
    async function restore() {
      const token = await loadToken();
      if (!token) {
        setState(SIGNED_OUT);
        return;
      }
      try {
        await refreshMe();
      } catch (error) {
        // Com 401 a sessão já terminou. Em outra falha o token continua valendo, e dá para tentar de novo.
        if (getToken()) setState({ ...SIGNED_OUT, token, error });
      }
    }
    restore();
  }, [refreshMe]);

  const logout = useCallback(async () => {
    setState(SIGNED_OUT);
    await clearToken();
  }, []);

  const login = useCallback(
    async (email, password) => {
      // Um token antigo faria a senha errada parecer sessão vencida.
      await logout();
      const { token } = await api.login(email, password);
      await saveToken(token);
      try {
        return await refreshMe();
      } catch (error) {
        await logout();
        throw error;
      }
    },
    [api, logout, refreshMe],
  );

  const value = useMemo(() => ({ ...state, login, logout, refreshMe }), [state, login, logout, refreshMe]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession precisa estar dentro de um SessionProvider');
  return session;
}
