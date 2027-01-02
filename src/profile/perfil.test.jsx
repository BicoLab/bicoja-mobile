import { Linking } from 'react-native';
import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Profile from '../../app/(abas)/perfil';
import Preview from '../../app/(abas)/perfil/previa';
import SocialLinks from '../../app/(abas)/perfil/redes';
import UserProfile from '../../app/usuario/[id]';
import { ApiError } from '../api/ApiError';
import { getToken } from '../session/token';
import { openAs } from './testApp';

let mockFocus;
jest.mock('../storage', () => {
  const values = new Map();
  return { getItem: jest.fn(async (key) => values.get(key) ?? null), setItem: jest.fn(async (key, value) => void values.set(key, value)) };
});
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), push: jest.fn() },
  Redirect: () => null,
  useLocalSearchParams: jest.fn(),
  // Guarda o efeito, para o teste poder simular a volta para a tela.
  useFocusEffect: (effect) => {
    mockFocus = effect;
    require('react').useEffect(effect, [effect]);
  },
}));

const press = async (name) => fireEvent.press(await screen.findByRole('button', { name }));

beforeEach(() => jest.clearAllMocks());

test('profile_showsRatingsWorkAndPersonalData', async () => {
  await openAs('joana', <Profile />);

  expect(await screen.findByText('Joana da Silva')).toBeOnTheScreen();
  expect(screen.getByText('Popular, Cuiabá. No Bico Já desde outubro de 2026.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Nota 4,9 como profissional, 23 serviços')).toBeOnTheScreen();
  expect(screen.getByLabelText('Nota 4,7 como contratante, 8 serviços')).toBeOnTheScreen();
  expect(screen.getByText('Limpeza, Bar e restaurante, Eventos')).toBeOnTheScreen();
  expect(screen.getByText('Até 5 km')).toBeOnTheScreen();
  expect(screen.getByText('Segunda a sexta')).toBeOnTheScreen();
  expect(screen.getByText('@joanadasilva.faxina')).toBeOnTheScreen();
  expect(screen.getByText('Não vinculado')).toBeOnTheScreen();
  expect(screen.getByText('***.982.247-**')).toBeOnTheScreen();
  expect(screen.getByText('14/03/1991')).toBeOnTheScreen();
  expect(screen.getByText('(65) 99118-1188')).toBeOnTheScreen();
  expect(screen.getByText('Rua Rui Barbosa, 210, Popular')).toBeOnTheScreen();
  expect(screen.getByText('R$ 340,00')).toBeOnTheScreen();
});

test('profile_withoutWork_offersToCompleteIt', async () => {
  await openAs('claudia', <Profile />);
  await press('Marcar meus serviços');

  expect(router.push).toHaveBeenCalledWith('/perfil/trabalho');
  expect(screen.getByLabelText('Ainda sem nota como profissional')).toBeOnTheScreen();
  expect(screen.queryByText('Distância')).toBeNull();
});

test('profile_backInFocus_reloads', async () => {
  const api = await openAs('joana', <Profile />);
  await screen.findByText('@joanadasilva.faxina');
  await api.saveSocial({ linkedin: '', instagram: 'joana.nova' });
  await act(async () => mockFocus());

  expect(await screen.findByText('@joana.nova')).toBeOnTheScreen();
});

test('profile_offline_showsRetry', async () => {
  const wallet = jest.fn().mockRejectedValueOnce(new ApiError(0, 'Sem servidor')).mockResolvedValue({ balance: 10, entries: [] });
  await openAs('joana', <Profile />, { wallet });
  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  // Dá para sair da conta mesmo sem servidor.
  expect(screen.getByRole('button', { name: 'Sair da conta' })).toBeOnTheScreen();

  await press('Tentar de novo');
  expect(await screen.findByText('R$ 10,00')).toBeOnTheScreen();
});

test('profile_signOut_endsTheSession', async () => {
  await openAs('joana', <Profile />);
  await press('Sair da conta');
  await waitFor(() => expect(getToken()).toBeNull());
});

test('preview_showsWhatOthersSee', async () => {
  const api = await openAs('joana', <Preview />);

  expect(await screen.findByText('Muito caprichosa, deixou a casa impecável.')).toBeOnTheScreen();
  expect(api.publicProfile).toHaveBeenCalledWith('joana');
  expect(screen.getByText('Limpeza, Bar e restaurante, Eventos')).toBeOnTheScreen();
  expect(screen.getAllByLabelText('5 de 5 estrelas')).toHaveLength(2);
  expect(screen.getByText('CPF, celular, e-mail e endereço nunca aparecem no seu perfil.')).toBeOnTheScreen();
  for (const secret of ['***.982.247-**', '(65) 99118-1188', 'joana@bicoja.dev']) expect(screen.queryByText(secret)).toBeNull();
});

test('otherUser_opensTheSocialLink', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();
  useLocalSearchParams.mockReturnValue({ id: 'joana' });
  await openAs('claudia', <UserProfile />);
  await press('Abrir Instagram');

  expect(openURL).toHaveBeenCalledWith('https://www.instagram.com/joanadasilva.faxina');
  expect(screen.queryByRole('button', { name: 'Abrir LinkedIn' })).toBeNull();
});

test('otherUser_withoutReviews_saysSo', async () => {
  useLocalSearchParams.mockReturnValue({ id: 'claudia' });
  await openAs('joana', <UserProfile />);

  expect(await screen.findByText('Cláudia Martins')).toBeOnTheScreen();
  expect(screen.getByText('Nenhuma avaliação ainda.')).toBeOnTheScreen();
  expect(screen.queryByText('Serviços que faz')).toBeNull();
});

test('otherUser_notFound_showsTheServerMessage', async () => {
  useLocalSearchParams.mockReturnValue({ id: 'ninguem' });
  await openAs('joana', <UserProfile />);
  expect(await screen.findByText('Usuário não encontrado')).toBeOnTheScreen();
});

test('social_savesOnlyTheNames_andBlankRemoves', async () => {
  const api = await openAs('joana', <SocialLinks />);
  expect(await screen.findByLabelText('Instagram')).toHaveDisplayValue('joanadasilva.faxina');
  await fireEvent.changeText(screen.getByLabelText('LinkedIn'), 'https://www.linkedin.com/in/joana-silva/');
  await fireEvent.changeText(screen.getByLabelText('Instagram'), '');
  await press('Salvar');

  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  expect(api.saveSocial).toHaveBeenCalledWith({ linkedin: 'joana-silva', instagram: null });
});

test('social_invalid_showsTheErrorOnTheField', async () => {
  const api = await openAs('joana', <SocialLinks />);
  await fireEvent.changeText(await screen.findByLabelText('Instagram'), 'joana..silva');
  await press('Salvar');

  expect(screen.getByText('Use só letras, números, ponto e sublinhado, até 30 caracteres.')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Instagram'), 'joana.silva');
  expect(screen.queryByText(/até 30 caracteres/)).toBeNull();
  expect(api.saveSocial).not.toHaveBeenCalled();
});

test('social_offline_keepsTheText', async () => {
  await openAs('joana', <SocialLinks />, { saveSocial: jest.fn().mockRejectedValue(new ApiError(0, 'Sem servidor')) });
  await fireEvent.changeText(await screen.findByLabelText('LinkedIn'), 'joana-silva');
  await press('Salvar');

  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  expect(screen.getByLabelText('LinkedIn')).toHaveDisplayValue('joana-silva');
  expect(router.back).not.toHaveBeenCalled();
});
