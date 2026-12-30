import { createFixtures } from './fixtures';
import { createHttp } from './http';
import { httpApi } from './httpApi';
import { mockApi } from './mockApi';

const DEFAULT_URL = 'http://localhost:8080/api';
const MOCK_DELAY_MS = 300;

// `http` usa o backend de verdade; qualquer outro valor, a API simulada.
export function createApi({ getToken, onUnauthorized }) {
  // O Expo só troca variáveis escritas por extenso, então não dá para receber `process.env` inteiro.
  if (process.env.EXPO_PUBLIC_API_MODE === 'http') {
    const baseUrl = process.env.EXPO_PUBLIC_API_URL || DEFAULT_URL;
    return httpApi(createHttp({ baseUrl, getToken, onUnauthorized }));
  }
  return mockApi(createFixtures(Date.now()), { getToken, onUnauthorized, delayMs: MOCK_DELAY_MS });
}
