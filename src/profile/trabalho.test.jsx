import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import WorkSettings from '../../app/(abas)/perfil/trabalho';
import { ApiError } from '../api/ApiError';
import { openAs } from './testApp';

jest.mock('../storage', () => {
  const values = new Map();
  return { getItem: jest.fn(async (key) => values.get(key) ?? null), setItem: jest.fn(async (key, value) => void values.set(key, value)) };
});
jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(),
  geocodeAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

const press = async (name) => fireEvent.press(await screen.findByRole('button', { name }));
const mark = async (name) => fireEvent.press(await screen.findByRole('checkbox', { name }));

beforeEach(() => {
  jest.clearAllMocks();
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ granted: true });
  Location.geocodeAsync.mockResolvedValue([{ latitude: -15.6, longitude: -56.1 }]);
});

test('noDays_showsError', async () => {
  const api = await openAs('claudia', <WorkSettings />);
  await mark('Pintura');
  await press('Salvar');

  expect(screen.getByText('Marque pelo menos um dia.')).toBeOnTheScreen();
  await mark('Sáb');
  expect(screen.queryByText('Marque pelo menos um dia.')).toBeNull();
  expect(api.saveProfessionalProfile).not.toHaveBeenCalled();
});

test('noSkills_showsError', async () => {
  const api = await openAs('claudia', <WorkSettings />);
  await mark('Sáb');
  await press('Salvar');

  expect(screen.getByText('Marque pelo menos um serviço.')).toBeOnTheScreen();
  expect(api.saveProfessionalProfile).not.toHaveBeenCalled();
});

test('save_enablesTrabalharMode', async () => {
  const api = await openAs('claudia', <WorkSettings />);
  expect((await api.me()).canWork).toBe(false);
  await mark('Pintura');
  await mark('Sáb');
  await press('Salvar');

  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  expect(api.saveProfessionalProfile).toHaveBeenCalledWith({ skills: ['pintura'], radiusKm: 5, lat: -15.6, lng: -56.1, availableDays: ['SATURDAY'], bio: null });
  expect((await api.me()).canWork).toBe(true);
});

test('edit_keepsTheSavedPlaceAndBio', async () => {
  const saved = { skills: ['limpeza'], radiusKm: 29, lat: -15.59, lng: -56.1, availableDays: ['MONDAY'], bio: 'Faço faxina há dez anos.' };
  const api = await openAs('joana', <WorkSettings />, { professionalProfile: jest.fn(async () => saved) });
  expect(await screen.findByRole('checkbox', { name: 'Limpeza' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Seg' })).toBeChecked();

  await press('Aumentar a distância');
  expect(screen.getByRole('button', { name: 'Aumentar a distância' })).toBeDisabled();
  await press('Salvar');

  await waitFor(() => expect(api.saveProfessionalProfile).toHaveBeenCalledWith({ ...saved, radiusKm: 30 }));
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
});

test('save_doubleTap_sendsOneRequest', async () => {
  let finish;
  const saveProfessionalProfile = jest.fn(() => new Promise((resolve) => { finish = resolve; }));
  await openAs('joana', <WorkSettings />, { saveProfessionalProfile });
  // O `await` do toque só termina com a resposta, então os dois ficam soltos até ela chegar.
  const button = await screen.findByRole('button', { name: 'Salvar' });
  const taps = [fireEvent.press(button)];
  await waitFor(() => expect(saveProfessionalProfile).toHaveBeenCalled());
  taps.push(fireEvent.press(button));

  expect(button).toBeDisabled();
  finish({});
  await Promise.all(taps);
  expect(saveProfessionalProfile).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(router.back).toHaveBeenCalled());
});

test('save_offline_showsTheMessageAndKeepsTheChoices', async () => {
  await openAs('joana', <WorkSettings />, { saveProfessionalProfile: jest.fn().mockRejectedValue(new ApiError(0, 'Sem servidor')) });
  await mark('Pintura');
  await press('Salvar');

  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  expect(screen.getByRole('checkbox', { name: 'Pintura' })).toBeChecked();
  expect(router.back).not.toHaveBeenCalled();
});

test('locationDenied_explainsAndOffersSettings', async () => {
  Location.requestForegroundPermissionsAsync.mockResolvedValue({ granted: false });
  await openAs('claudia', <WorkSettings />);
  await mark('Pintura');
  await mark('Sáb');
  await press('Salvar');

  expect(await screen.findByText(/precisa da sua localização/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Abrir configurações' })).toBeOnTheScreen();
});
