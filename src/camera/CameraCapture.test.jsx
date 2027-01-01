import { AppState, Linking } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { takePictureAsync, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, saveAsync } from 'expo-image-manipulator';
import { CameraCapture } from './CameraCapture';

const press = (name) => fireEvent.press(screen.getByRole('button', { name }));

async function open(permission) {
  const ask = jest.fn();
  const check = jest.fn();
  if (permission !== undefined) useCameraPermissions.mockReturnValue([permission, ask, check]);
  const onPhoto = jest.fn();
  const onClose = jest.fn();
  await render(<CameraCapture facing="front" title="Selfie" hint="Rosto inteiro" reason="Precisamos da câmera." onPhoto={onPhoto} onClose={onClose} />);
  return { ask, check, onPhoto, onClose };
}

const allowed = useCameraPermissions.getMockImplementation();
beforeEach(() => {
  jest.clearAllMocks();
  useCameraPermissions.mockReset().mockImplementation(allowed);
});

test('takePicture_deliversTheReducedJpeg', async () => {
  const { onPhoto } = await open();
  expect(screen.getByTestId('camera-front')).toBeOnTheScreen();
  await press('Tirar foto');

  await waitFor(() => expect(onPhoto).toHaveBeenCalledWith({ uri: expect.stringMatching(/-menor\.jpg$/) }));
  expect(ImageManipulator.manipulate).toHaveBeenCalledWith(expect.any(String), { maxWidth: 1600, maxHeight: 1600 });
  expect(saveAsync).toHaveBeenCalledWith({ format: 'jpeg', compress: 0.8 });
});

test('doubleTap_takesOnePicture', async () => {
  let finish;
  takePictureAsync.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  const { onPhoto } = await open();
  // Sem await: o primeiro toque só termina quando a foto sai.
  const firstTap = press('Tirar foto');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Tirar foto' })).toBeDisabled());
  const secondTap = press('Tirar foto');
  finish({ uri: 'file:///a.jpg' });
  await Promise.all([firstTap, secondTap]);

  expect(takePictureAsync).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(onPhoto).toHaveBeenCalledTimes(1));
});

test('pictureFails_showsMessageAndLetsTryAgain', async () => {
  takePictureAsync.mockRejectedValueOnce(new Error('camera is not ready'));
  const { onPhoto } = await open();
  await press('Tirar foto');

  expect(await screen.findByText('Não foi possível tirar a foto. Tente de novo.')).toBeOnTheScreen();
  expect(onPhoto).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Tirar foto' })).toBeEnabled();
});

test('firstTime_asksForThePermission', async () => {
  const { ask } = await open({ granted: false, canAskAgain: true, status: 'undetermined' });
  expect(ask).toHaveBeenCalledTimes(1);
});

test('denied_explainsOpensSettingsAndChecksAgainOnReturn', async () => {
  const listen = jest.spyOn(AppState, 'addEventListener');
  const settings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  const { ask, check, onClose } = await open({ granted: false, canAskAgain: false, status: 'denied' });

  expect(screen.getByText('Precisamos da câmera.')).toBeOnTheScreen();
  expect(screen.queryByTestId('camera-front')).toBeNull();
  expect(ask).not.toHaveBeenCalled();
  await press('Abrir configurações');
  expect(settings).toHaveBeenCalled();

  await act(() => listen.mock.calls.filter(([type]) => type === 'change').forEach(([, listener]) => listener('active')));
  expect(check).toHaveBeenCalled();

  await press('Voltar');
  expect(onClose).toHaveBeenCalled();
});
