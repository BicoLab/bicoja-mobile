import { getItem, setItem } from '../storage';

// O token fica guardado no aparelho e, enquanto o app está aberto, também na memória, porque
// cada chamada ao servidor precisa dele na hora.
const KEY = 'bicoja.token';
const listeners = new Set();
let current = null;

export const getToken = () => current;

export async function loadToken() {
  current = await getItem(KEY);
  return current;
}

export function saveToken(token) {
  current = token;
  return setItem(KEY, token);
}

export const clearToken = () => saveToken(null);

// A camada de API avisa aqui quando o servidor recusa o token (401); o SessionProvider escuta.
export const notifyUnauthorized = () => listeners.forEach((listener) => listener());

export function onUnauthorized(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
