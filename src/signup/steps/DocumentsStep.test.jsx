import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useCameraPermissions } from 'expo-camera';
import { ApiProvider } from '../../api/ApiContext';
import { ApiError } from '../../api/ApiError';
import { useSession } from '../../session/SessionContext';
import { DocumentsStep } from './DocumentsStep';

jest.mock('../../session/SessionContext', () => ({ useSession: jest.fn() }));

const press = async (name) => fireEvent.press(await screen.findByRole('button', { name }));

async function open({ uploadDocument = jest.fn(async () => null), refreshMe = jest.fn(async () => ({})) } = {}) {
  useSession.mockReturnValue({ refreshMe });
  const onDone = jest.fn();
  await render(<ApiProvider api={{ uploadDocument }}><DocumentsStep onDone={onDone} /></ApiProvider>);
  return { uploadDocument, refreshMe, onDone };
}

async function photograph(button) {
  await press(button);
  await press('Tirar foto');
}

const allowed = useCameraPermissions.getMockImplementation();
beforeEach(() => useCameraPermissions.mockReset().mockImplementation(allowed));

test('bothPhotos_uploadsAndContinues', async () => {
  const { uploadDocument, refreshMe, onDone } = await open();
  await photograph('Tirar foto do documento');
  await screen.findByText('Foto enviada');
  await photograph('Tirar selfie');
  await waitFor(() => expect(screen.getAllByText('Foto enviada')).toHaveLength(2));

  expect(uploadDocument.mock.calls).toEqual([
    ['RG', { uri: expect.stringMatching(/^file:/) }],
    ['SELFIE', { uri: expect.stringMatching(/^file:/) }],
  ]);
  expect(onDone).not.toHaveBeenCalled();

  await press('Continuar');
  await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
  expect(refreshMe).toHaveBeenCalledTimes(1);
});

test('documentUsesTheBackCameraAndSelfieTheFront', async () => {
  await open();
  await press('Tirar foto do documento');
  expect(screen.getByTestId('camera-back')).toBeOnTheScreen();
  await press('Voltar');
  await press('Tirar selfie');
  expect(screen.getByTestId('camera-front')).toBeOnTheScreen();
});

test('missingPhoto_doesNotContinue', async () => {
  const { refreshMe, onDone } = await open();
  await photograph('Tirar foto do documento');
  await screen.findByText('Foto enviada');
  await press('Continuar');

  expect(screen.getByText('Envie as duas fotos para continuar.')).toBeOnTheScreen();
  expect(refreshMe).not.toHaveBeenCalled();
  expect(onDone).not.toHaveBeenCalled();
});

test('changingTheDocument_asksForAnotherPhoto', async () => {
  const { uploadDocument } = await open();
  await photograph('Tirar foto do documento');
  await screen.findByText('Foto enviada');
  await fireEvent.press(screen.getByRole('radio', { name: 'CNH' }));
  expect(screen.queryByText('Foto enviada')).toBeNull();

  await photograph('Tirar foto do documento');
  await screen.findByText('Foto enviada');
  expect(uploadDocument).toHaveBeenLastCalledWith('CNH', expect.anything());
});

test('uploadFails_sendsTheSamePhotoAgain', async () => {
  const uploadDocument = jest.fn().mockRejectedValueOnce(new ApiError(0, 'Sem servidor')).mockResolvedValue(null);
  await open({ uploadDocument });
  await photograph('Tirar foto do documento');
  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  await press('Enviar de novo');

  expect(await screen.findByText('Foto enviada')).toBeOnTheScreen();
  expect(uploadDocument.mock.calls[1]).toEqual(uploadDocument.mock.calls[0]);
});

test('whileUploading_cannotContinueOrChangeTheDocument', async () => {
  let finish;
  await open({ uploadDocument: jest.fn(() => new Promise((resolve) => { finish = resolve; })) });
  await photograph('Tirar foto do documento');
  await screen.findByText('Enviando a foto');

  expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled();
  expect(screen.getByRole('radio', { name: 'CNH' })).toBeDisabled();
  await act(async () => finish(null));
  expect(screen.getByRole('button', { name: 'Continuar' })).toBeEnabled();
});

test('refreshFails_showsMessageAndStays', async () => {
  const refreshMe = jest.fn().mockRejectedValueOnce(new ApiError(0, 'Sem servidor')).mockResolvedValue({});
  const { onDone } = await open({ refreshMe });
  await photograph('Tirar foto do documento');
  await screen.findByText('Foto enviada');
  await photograph('Tirar selfie');
  await waitFor(() => expect(screen.getAllByText('Foto enviada')).toHaveLength(2));
  await press('Continuar');
  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();
  expect(onDone).not.toHaveBeenCalled();

  await press('Continuar');
  await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
});

test('documents_cameraDenied_showsExplanation', async () => {
  useCameraPermissions.mockReturnValue([{ granted: false, canAskAgain: false, status: 'denied' }, jest.fn(), jest.fn()]);
  await open();
  await press('Tirar foto do documento');

  expect(screen.getByText(/precisa da câmera/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Abrir configurações' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Tirar foto' })).toBeNull();
});
