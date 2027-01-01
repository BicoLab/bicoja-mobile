import { Text } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import Situation from '../../app/situacao';
import { ApiProvider } from '../api/ApiContext';
import { ApiError } from '../api/ApiError';
import { AccessGate } from './AccessGate';
import { useSession } from './SessionContext';

jest.mock('./SessionContext', () => ({ useSession: jest.fn() }));
jest.mock('expo-router', () => {
  const { Text: MockText } = require('react-native');
  return { Redirect: ({ href }) => <MockText>{`vai para ${href}`}</MockText> };
});

const ME = { id: 'u1', name: 'Joana da Silva', status: 'APPROVED', rejectionReason: null, suspension: null, canUseApp: true };
const press = async (name) => fireEvent.press(await screen.findByRole('button', { name }));

async function open(change, { refreshMe = jest.fn(async () => ({})), uploadDocument = jest.fn(async () => null) } = {}) {
  const session = { me: change && { ...ME, ...change }, refreshMe, logout: jest.fn() };
  useSession.mockReturnValue(session);
  await render(<AccessGate><Text>abas</Text></AccessGate>);
  return { ...session, uploadDocument };
}

// Confere que a porta manda para a situação e abre essa tela com a mesma sessão.
async function openSituation(change, options) {
  const session = await open({ canUseApp: false, ...change }, options);
  expect(screen.getByText('vai para /situacao')).toBeOnTheScreen();
  expect(screen.queryByText('abas')).toBeNull();
  await screen.rerender(<ApiProvider api={{ uploadDocument: session.uploadDocument }}><Situation /></ApiProvider>);
  return session;
}

test('pendingReview_showsTabs', async () => {
  await open({ status: 'PENDING_REVIEW' });
  expect(screen.getByText('abas')).toBeOnTheScreen();
});

test('signedOut_goesToSignIn', async () => {
  await open(null);
  expect(screen.getByText('vai para /entrar')).toBeOnTheScreen();
});

test('pendingDocuments_asksForThePhotos', async () => {
  await openSituation({ status: 'PENDING_DOCUMENTS' });
  expect(screen.getByText('Envie seu documento e sua selfie')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Tirar foto do documento' })).toBeOnTheScreen();
});

test('rejected_showsReasonAndResend', async () => {
  await openSituation({ status: 'REJECTED', rejectionReason: 'A foto do documento está cortada.' });
  expect(screen.getByText('Seu cadastro foi devolvido')).toBeOnTheScreen();
  expect(screen.getByText('A foto do documento está cortada.')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Tirar selfie' })).toBeNull();

  await press('Enviar de novo');
  expect(screen.getByRole('button', { name: 'Tirar selfie' })).toBeOnTheScreen();
  // O motivo continua à vista enquanto a pessoa refaz as fotos.
  expect(screen.getByText('A foto do documento está cortada.')).toBeOnTheScreen();
});

test('suspended_showsEndDateAndReason', async () => {
  await openSituation({ suspension: { reason: 'Faltou sem avisar', endsAt: '2027-01-07T15:00:00-04:00' } });
  expect(screen.getByText('Sua conta está suspensa até 07/01/2027')).toBeOnTheScreen();
  expect(screen.getByText('Faltou sem avisar')).toBeOnTheScreen();
});

test('suspendedWithoutEnd_showsNoDate', async () => {
  await openSituation({ suspension: { reason: 'Assédio', endsAt: null } });
  expect(screen.getByText('Sua conta está suspensa')).toBeOnTheScreen();
});

test('closed_showsClosedMessage', async () => {
  // Uma conta encerrada não volta, mesmo que ainda tenha uma suspensão.
  await openSituation({ status: 'CLOSED', suspension: { reason: 'Assédio', endsAt: null } });
  expect(screen.getByText('Esta conta foi encerrada')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Conferir de novo' })).toBeNull();
});

test('checkAgain_asksTheServerAndShowsTheFailure', async () => {
  const refreshMe = jest.fn().mockRejectedValue(new ApiError(0, 'Sem servidor'));
  const { logout } = await openSituation({ suspension: { reason: 'Assédio', endsAt: null } }, { refreshMe });
  await press('Conferir de novo');
  expect(await screen.findByText('Sem servidor')).toBeOnTheScreen();

  await press('Sair da conta');
  await waitFor(() => expect(logout).toHaveBeenCalled());
});

test('situation_withAccessGoesToTheApp', async () => {
  useSession.mockReturnValue({ me: ME });
  await render(<Situation />);
  expect(screen.getByText('vai para /')).toBeOnTheScreen();
});
