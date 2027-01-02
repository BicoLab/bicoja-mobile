import { render } from '@testing-library/react-native';
import { ApiProvider } from '../api/ApiContext';
import { createFixtures, DEMO_PASSWORD } from '../api/fixtures';
import { mockApi } from '../api/mockApi';
import { ModeProvider } from '../session/ModeContext';
import { SessionProvider, useSession } from '../session/SessionContext';
import { clearToken, getToken, notifyUnauthorized, saveToken } from '../session/token';

// As telas do app só aparecem depois de conferida a sessão, como na porta de entrada.
function SignedIn({ children }) {
  return useSession().me ? children : null;
}

// Abre uma tela com a API simulada e a pessoa já na conta. `change` troca funções da API.
export async function openAs(name, screen, change = {}) {
  clearToken();
  const api = { ...mockApi(createFixtures(Date.now()), { getToken, onUnauthorized: notifyUnauthorized }), ...change };
  const { token } = await api.login(`${name}@bicoja.dev`, DEMO_PASSWORD);
  await saveToken(token);
  for (const call of ['saveProfessionalProfile', 'saveSocial', 'publicProfile']) jest.spyOn(api, call);
  await render(
    <ApiProvider api={api}>
      <SessionProvider>
        <ModeProvider>
          <SignedIn>{screen}</SignedIn>
        </ModeProvider>
      </SessionProvider>
    </ApiProvider>,
  );
  return api;
}
