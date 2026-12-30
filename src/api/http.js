import { File } from 'expo-file-system';
import { ApiError } from './ApiError';

const NETWORK_MESSAGE = 'Não foi possível falar com o servidor. Confira se o celular está na mesma rede.';
const SERVER_MESSAGE = 'O servidor teve um problema. Tente de novo em instantes.';

// Sem limite, um IP errado deixaria a tela esperando por minutos. Fotos levam mais tempo.
const TIMEOUT_MS = 15000;
const UPLOAD_TIMEOUT_MS = 60000;

function withQuery(url, query = {}) {
  const pairs = Object.entries(query)
    .filter(([, value]) => value != null && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
  return pairs.length ? `${url}?${pairs.join('&')}` : url;
}

// O fetch do Expo não aceita o `{ uri }` do React Native no FormData; o arquivo entra como `File`.
function toFormData(values) {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value == null) continue;
    form.append(key, value.uri ? new File(value.uri) : String(value));
  }
  return form;
}

function parse(status, text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(status, SERVER_MESSAGE);
  }
}

function toApiError(status, text) {
  const body = parse(status, text);
  return new ApiError(status, body?.message ?? SERVER_MESSAGE, body?.fields ?? {});
}

export function createHttp({ baseUrl, getToken, onUnauthorized, fetch: fetchFn }) {
  // `read` lê o corpo de uma resposta com sucesso.
  async function send(method, path, { query, body, headers, timeoutMs = TIMEOUT_MS, read = (response) => response.text() } = {}) {
    const token = getToken();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    let content;
    try {
      response = await (fetchFn ?? globalThis.fetch)(withQuery(baseUrl + path, query), {
        method,
        headers: { ...headers, ...(token && { Authorization: `Bearer ${token}` }) },
        body,
        signal: controller.signal,
      });
      content = response.ok ? await read(response) : await response.text();
    } catch {
      throw new ApiError(0, NETWORK_MESSAGE);
    } finally {
      clearTimeout(timer);
    }

    if (response.ok) return { status: response.status, content };
    // Sem token, o 401 é a senha errada; com um token já trocado, é resposta de uma sessão antiga.
    if (response.status === 401 && token && token === getToken()) onUnauthorized();
    throw toApiError(response.status, content);
  }

  async function sendJson(method, path, options) {
    const { status, content } = await send(method, path, options);
    return parse(status, content);
  }

  const withBody = (method) => (path, body = {}) =>
    sendJson(method, path, { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } });

  return {
    get: (path, query) => sendJson('GET', path, { query }),
    post: withBody('POST'),
    put: withBody('PUT'),
    // Valores com `uri` são fotos; os vazios não são enviados.
    postMultipart: async (path, values) => sendJson('POST', path, { body: toFormData(values), timeoutMs: UPLOAD_TIMEOUT_MS }),
    getBlob: async (path) => (await send('GET', path, { read: (response) => response.blob() })).content,
  };
}
