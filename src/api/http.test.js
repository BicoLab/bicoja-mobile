import { ApiError } from './ApiError';
import { createHttp } from './http';

jest.mock('expo-file-system', () => ({
  File: class {
    constructor(uri) {
      this.uri = uri;
    }
  },
}));

const BASE = 'http://192.168.0.10:8080/api';
const NETWORK_MESSAGE = 'Não foi possível falar com o servidor. Confira se o celular está na mesma rede.';

function response(status, body) {
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  return { ok: status >= 200 && status < 300, status, text: async () => text, blob: async () => 'blob' };
}

function setup({ reply, token = 'abc', fetch = jest.fn(async () => reply) } = {}) {
  const session = { token };
  const onUnauthorized = jest.fn();
  const http = createHttp({ baseUrl: BASE, getToken: () => session.token, onUnauthorized, fetch });
  return { http, fetch, onUnauthorized, session };
}

test('http_sendsBearerToken', async () => {
  const { http, fetch } = setup({ reply: response(200, { id: 'u1' }) });

  await expect(http.get('/me')).resolves.toEqual({ id: 'u1' });

  const [url, options] = fetch.mock.calls[0];
  expect(url).toBe(`${BASE}/me`);
  expect(options.method).toBe('GET');
  expect(options.headers.Authorization).toBe('Bearer abc');
});

test('http_errorBody_becomesApiError', async () => {
  const { http } = setup({ reply: response(409, { message: 'CPF já cadastrado', fields: { cpf: 'Repetido' } }) });

  const error = await http.post('/auth/register', {}).catch((e) => e);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 409, message: 'CPF já cadastrado', fields: { cpf: 'Repetido' } });
});

test('http_errorWithoutJson_hasGenericMessage', async () => {
  const { http } = setup({ reply: response(502, '<html>Bad gateway</html>') });

  await expect(http.get('/me')).rejects.toMatchObject({
    status: 502,
    message: 'O servidor teve um problema. Tente de novo em instantes.',
    fields: {},
  });
});

test('http_on401_callsOnUnauthorized', async () => {
  const { http, onUnauthorized } = setup({ reply: response(401, { message: 'Entre de novo', fields: {} }) });

  await expect(http.get('/me')).rejects.toMatchObject({ status: 401 });
  expect(onUnauthorized).toHaveBeenCalledTimes(1);
});

test('http_401WithoutToken_isWrongPassword_notExpiredSession', async () => {
  const { http, onUnauthorized } = setup({ token: null, reply: response(401, { message: 'E-mail ou senha incorretos', fields: {} }) });

  await expect(http.post('/auth/login', {})).rejects.toMatchObject({ status: 401, message: 'E-mail ou senha incorretos' });
  expect(onUnauthorized).not.toHaveBeenCalled();
});

test('http_401OfAnOldToken_keepsTheNewSession', async () => {
  const { http, fetch, onUnauthorized, session } = setup();
  fetch.mockImplementation(async () => {
    session.token = 'novo';
    return response(401, { message: 'Entre de novo', fields: {} });
  });

  await expect(http.get('/me')).rejects.toMatchObject({ status: 401 });
  expect(onUnauthorized).not.toHaveBeenCalled();
});

test('http_networkFailure_becomesStatus0', async () => {
  const { http } = setup({ fetch: jest.fn().mockRejectedValue(new TypeError('Network request failed')) });

  await expect(http.get('/jobs/nearby')).rejects.toMatchObject({ status: 0, message: NETWORK_MESSAGE });
});

test('http_serverNeverAnswers_becomesStatus0', async () => {
  jest.useFakeTimers();
  try {
    const fetch = jest.fn((url, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    const { http } = setup({ fetch });
    const result = http.get('/me').catch((e) => e);

    await jest.advanceTimersByTimeAsync(15000);

    expect(await result).toMatchObject({ status: 0, message: NETWORK_MESSAGE });
  } finally {
    jest.useRealTimers();
  }
});

test('http_emptyBody_becomesNull', async () => {
  await expect(setup({ reply: response(204) }).http.post('/jobs/1/finish')).resolves.toBeNull();
  await expect(setup({ reply: response(201) }).http.post('/jobs/1/review', { stars: 5 })).resolves.toBeNull();
});

test('http_query_isEncodedAndSkipsEmptyValues', async () => {
  const { http, fetch } = setup({ reply: response(200, []) });

  await http.get('/conversations/c1/messages', { after: '2026-12-13T07:00:00+00:00', role: undefined });

  expect(fetch.mock.calls[0][0]).toBe(`${BASE}/conversations/c1/messages?after=2026-12-13T07%3A00%3A00%2B00%3A00`);
});

test('http_postMultipart_sendsPhotoAsFileAndSkipsMissingValues', async () => {
  const append = jest.spyOn(FormData.prototype, 'append');
  const { http, fetch } = setup({ reply: response(200, { method: 'PHOTO' }) });

  await http.postMultipart('/jobs/1/checkin', { lat: -15.6, lng: null, photo: { uri: 'file:///foto.jpg' } });

  expect(append.mock.calls).toEqual([['lat', '-15.6'], ['photo', expect.objectContaining({ uri: 'file:///foto.jpg' })]]);
  const { body, headers } = fetch.mock.calls[0][1];
  expect(body).toBeInstanceOf(FormData);
  expect(headers['Content-Type']).toBeUndefined();
  append.mockRestore();
});

test('http_getBlob_returnsTheBytes', async () => {
  await expect(setup({ reply: response(200, 'x') }).http.getBlob('/files/a.jpg')).resolves.toBe('blob');
});
