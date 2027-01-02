import { BackHandler, Text } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import SignUp from '../../app/(auth)/cadastro';
import { ApiProvider } from '../api/ApiContext';
import { ApiError } from '../api/ApiError';
import { createFixtures } from '../api/fixtures';
import { mockApi } from '../api/mockApi';
import { ModeProvider, useMode } from '../session/ModeContext';
import { SessionProvider } from '../session/SessionContext';
import { clearToken, getToken, notifyUnauthorized } from '../session/token';

// O teste fica aqui, e não em app/, porque o Expo Router trata todo arquivo de app/ como rota.
jest.mock('../storage', () => ({ getItem: jest.fn(async () => null), setItem: jest.fn(async () => {}) }));
jest.mock('expo-router', () => {
  const { Text: MockText } = require('react-native');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
    Redirect: ({ href }) => <MockText>{`vai para ${href}`}</MockText>,
  };
});
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  geocodeAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

const PERSONAL = {
  'Nome completo': 'Ana Paula Nunes', CPF: '11144477735', 'Data de nascimento': '10051995', Celular: '65991457790',
  'E-mail': 'ana@exemplo.com', 'Crie uma senha': 'senha-da-ana',
};
const ADDRESS = { CEP: '78040000', Rua: 'Rua A', Número: '10', Bairro: 'Popular' };

const ShowMode = () => <Text>{`modo ${useMode().mode}`}</Text>;

async function open(change = {}) {
  const api = { ...mockApi(createFixtures(Date.now()), { getToken, onUnauthorized: notifyUnauthorized }), ...change };
  jest.spyOn(api, 'register');
  jest.spyOn(api, 'saveProfessionalProfile');
  await render(
    <ApiProvider api={api}>
      <SessionProvider>
        <ModeProvider>
          <SignUp />
          <ShowMode />
        </ModeProvider>
      </SessionProvider>
    </ApiProvider>,
  );
  return api;
}

async function fill(values) {
  for (const [label, value] of Object.entries(values)) await fireEvent.changeText(screen.getByLabelText(label), value);
}
const press = async (name) => fireEvent.press(await screen.findByRole('button', { name }));

async function goToDocuments(personal = PERSONAL) {
  await fill(personal);
  await press('Continuar');
  await fill(ADDRESS);
  await press('Criar minha conta');
}

async function photograph(button, sent) {
  await press(button);
  await press('Tirar foto');
  await waitFor(() => expect(screen.getAllByText('Foto enviada')).toHaveLength(sent));
}

async function goToWork() {
  await goToDocuments();
  await screen.findByText('Etapa 3 de 5: Documentos');
  await photograph('Tirar foto do documento', 1);
  await photograph('Tirar selfie', 2);
  await press('Continuar');
  await screen.findByRole('checkbox', { name: 'Pintura' });
}

beforeEach(() => {
  jest.clearAllMocks();
  clearToken();
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
  Location.geocodeAsync.mockResolvedValue([{ latitude: -15.6, longitude: -56.1 }]);
});

test('stepper_cannotAdvanceWithErrors', async () => {
  const api = await open();
  await fill({ ...PERSONAL, CPF: '11111111111' });
  await press('Continuar');

  expect(screen.getByText('Etapa 1 de 5: Dados pessoais')).toBeOnTheScreen();
  expect(screen.getByText('CPF inválido. Confira os números.')).toBeOnTheScreen();

  await fill({ CPF: PERSONAL.CPF });
  expect(screen.queryByText('CPF inválido. Confira os números.')).toBeNull();
  await press('Continuar');
  expect(screen.getByText('Etapa 2 de 5: Endereço')).toBeOnTheScreen();

  await press('Criar minha conta');
  expect(screen.getByText('Escreva a rua.')).toBeOnTheScreen();
  expect(api.register).not.toHaveBeenCalled();
});

test('duplicateCpf_showsErrorOnCpfField', async () => {
  await open();
  await goToDocuments({ ...PERSONAL, CPF: '52998224725' });

  expect(await screen.findByText('CPF já cadastrado')).toBeOnTheScreen();
  expect(screen.getByText('Etapa 1 de 5: Dados pessoais')).toBeOnTheScreen();
  expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25');
});

test('register_sendsTheContractFormatAndSignsIn', async () => {
  const api = await open();
  await goToDocuments();
  await screen.findByText('Etapa 3 de 5: Documentos');

  expect(api.register).toHaveBeenCalledTimes(1);
  expect(api.register).toHaveBeenCalledWith({
    name: 'Ana Paula Nunes', cpf: '11144477735', birthDate: '1995-05-10', phone: '65991457790', email: 'ana@exemplo.com', password: 'senha-da-ana',
    address: { cep: '78040-000', street: 'Rua A', number: '10', complement: null, neighborhood: 'Popular', city: 'Cuiabá', state: 'MT' },
  });
  expect(getToken()).not.toBeNull();
  // A conta já existe: não dá para voltar aos dados.
  expect(screen.queryByRole('button', { name: 'Voltar' })).toBeNull();
});

test('androidBack_returnsToThePreviousStepWithTheData', async () => {
  const listen = jest.spyOn(BackHandler, 'addEventListener');
  await open();
  await fill(PERSONAL);
  await press('Continuar');
  await act(() => listen.mock.lastCall[1]());

  expect(screen.getByText('Etapa 1 de 5: Dados pessoais')).toBeOnTheScreen();
  expect(screen.getByLabelText('Nome completo')).toHaveDisplayValue('Ana Paula Nunes');
});

test('register_offline_showsRetryAndKeepsTheData', async () => {
  await open({ register: jest.fn().mockRejectedValue(new ApiError(0, 'Sem servidor')) });
  await goToDocuments();

  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  expect(screen.getByLabelText('Rua')).toHaveDisplayValue('Rua A');
  expect(screen.getByRole('button', { name: 'Criar minha conta' })).toBeEnabled();
});

test('accountCreatedButLoginFailed_goesToSignIn', async () => {
  await open({ login: jest.fn().mockRejectedValue(new ApiError(0, 'Sem servidor')) });
  await goToDocuments();

  await waitFor(() => expect(router.replace).toHaveBeenCalledWith({ pathname: '/entrar', params: { criada: '1', email: 'ana@exemplo.com' } }));
});

test('work_canBeSkipped_andTheChoiceSetsTheMode', async () => {
  const api = await open();
  await goToWork();
  await press('Continuar');
  await press('Trabalhar');

  expect(api.saveProfessionalProfile).not.toHaveBeenCalled();
  expect(screen.getByText('modo trabalhar')).toBeOnTheScreen();
  expect(router.replace).toHaveBeenCalledWith('/');
});

test('work_savesTheProfileAroundTheHomeAddress', async () => {
  const api = await open();
  await goToWork();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Pintura' }));
  await press('Continuar');
  expect(screen.getByText('Marque pelo menos um dia.')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sáb' }));
  await press('Aumentar a distância');
  await press('Continuar');
  await screen.findByText('Etapa 5 de 5: Escolha');

  expect(Location.geocodeAsync).toHaveBeenCalledWith('Rua A, 10, Popular, Cuiabá, MT, 78040-000');
  expect(api.saveProfessionalProfile).toHaveBeenCalledWith({ skills: ['pintura'], radiusKm: 6, lat: -15.6, lng: -56.1, availableDays: ['SATURDAY'], bio: null });
});

test('work_locationDenied_explainsAndLetsSkip', async () => {
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ granted: false });
  const api = await open();
  await goToWork();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Pintura' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sáb' }));
  await press('Continuar');

  expect(await screen.findByText(/precisa da sua localização/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Abrir configurações' })).toBeOnTheScreen();
  await press('Marcar depois, no Perfil');
  expect(await screen.findByText('Etapa 5 de 5: Escolha')).toBeOnTheScreen();
  expect(api.saveProfessionalProfile).not.toHaveBeenCalled();
});

test('expiredSession_goesToSignIn', async () => {
  await open({ categories: jest.fn(async () => { notifyUnauthorized(); throw new ApiError(401, 'Sua sessão terminou.'); }) });
  await goToDocuments();
  await screen.findByText('Etapa 3 de 5: Documentos');
  await photograph('Tirar foto do documento', 1);
  await photograph('Tirar selfie', 2);
  await press('Continuar');

  expect(await screen.findByText('vai para /entrar')).toBeOnTheScreen();
});
