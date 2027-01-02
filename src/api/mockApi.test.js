import { cuiabaIso } from '../format';
import { createFixtures, DEMO_PASSWORD } from './fixtures';
import { httpApi } from './httpApi';
import { mockApi } from './mockApi';

const MINUTE = 60000;
const HOUR = 60 * MINUTE;
// Quarta-feira, 9/12/2026, 10h em Cuiabá.
const START = Date.parse('2026-12-09T10:00:00-04:00');
const PHOTO = { uri: 'file:///foto.jpg' };

function setup() {
  const clock = { now: START };
  const session = { token: null };
  const onUnauthorized = jest.fn();
  const api = mockApi(createFixtures(START), { getToken: () => session.token, onUnauthorized, now: () => clock.now });
  const signIn = async (name) => {
    session.token = null;
    session.token = (await api.login(`${name}@bicoja.dev`, DEMO_PASSWORD)).token;
  };
  return { api, clock, session, onUnauthorized, signIn };
}

const byTitle = (jobs, title) => jobs.find((job) => job.title === title);

const NEW_ACCOUNT = {
  name: 'Ana Paula Nunes', cpf: '111.444.777-35', birthDate: '1995-05-10', phone: '65991457790',
  email: 'ana@exemplo.com', password: 'senha-da-ana',
  address: { cep: '78040-000', street: 'Rua A', number: '10', complement: null, neighborhood: 'Popular', city: 'Cuiabá', state: 'MT' },
};

const newJob = (startsAt, extra) => ({
  categorySlug: 'pintura', title: 'Pintar portão', description: 'Portão de ferro', tasks: ['Lixar'],
  startsAt: new Date(startsAt).toISOString(), deadlineAt: new Date(startsAt + 4 * HOUR).toISOString(),
  addressText: 'Rua Rui Barbosa, 210', neighborhood: 'Popular', lat: -15.601, lng: -56.097, price: 200, ...extra,
});

// Joana publica, Marcos se candidata e ela escolhe: devolve o pedido com o Pix esperando.
async function chooseMarcos({ api, signIn }, startsAt) {
  await signIn('joana');
  const job = await api.createJob(newJob(startsAt));
  await signIn('marcos');
  await api.apply(job.id, 'Posso fazer.');
  await signIn('joana');
  const [application] = await api.applications(job.id);
  const pix = await api.hire(job.id, application.id);
  return { job, application, pix };
}

test('mockApi_hasTheSameFunctionsAsHttpApi', () => {
  expect(Object.keys(setup().api).sort()).toEqual(Object.keys(httpApi({})).sort());
});

test('uploadBothDocuments_makesCanUseAppTrue', async () => {
  const { api, session } = setup();
  await expect(api.register(NEW_ACCOUNT)).resolves.toMatchObject({ status: 'PENDING_DOCUMENTS', canUseApp: false, canWork: false });
  session.token = (await api.login(NEW_ACCOUNT.email, NEW_ACCOUNT.password)).token;

  await api.uploadDocument('RG', PHOTO);
  expect((await api.me()).canUseApp).toBe(false);
  await api.uploadDocument('SELFIE', PHOTO);

  await expect(api.me()).resolves.toMatchObject({ status: 'PENDING_REVIEW', canUseApp: true });
  await expect(api.status()).resolves.toMatchObject({ documents: ['RG', 'SELFIE'], canUseApp: true });
});

test('demoAccountsWithoutAccess_showTheReasonAndCanResend', async () => {
  const { api, signIn } = setup();
  await signIn('paulo');
  await expect(api.me()).resolves.toMatchObject({ canUseApp: false, suspension: { reason: expect.any(String), endsAt: expect.any(String) } });
  await signIn('renato');
  await expect(api.me()).resolves.toMatchObject({ status: 'REJECTED', canUseApp: false, rejectionReason: 'A foto do documento está cortada.' });

  await api.uploadDocument('RG', PHOTO);
  await api.uploadDocument('SELFIE', PHOTO);
  await expect(api.me()).resolves.toMatchObject({ status: 'PENDING_REVIEW', canUseApp: true, rejectionReason: null });
});

test('register_refusesRepeatedCpfAndEmailAndMinors', async () => {
  const { api } = setup();
  await api.register(NEW_ACCOUNT);

  await expect(api.register({ ...NEW_ACCOUNT, email: 'outra@exemplo.com' })).rejects.toMatchObject({ status: 409, message: 'CPF já cadastrado' });
  await expect(api.register({ ...NEW_ACCOUNT, cpf: '390.533.447-05' })).rejects.toMatchObject({ status: 409, message: 'E-mail já cadastrado' });
  await expect(api.register({ ...NEW_ACCOUNT, cpf: '390.533.447-05', email: 'b@exemplo.com', birthDate: '2008-12-10' })).rejects.toMatchObject({ status: 422 });
});

test('login_wrongPassword_rejectsWith401_withoutEndingASession', async () => {
  const { api, onUnauthorized } = setup();

  await expect(api.login('joana@bicoja.dev', 'errada')).rejects.toMatchObject({ status: 401, message: 'E-mail ou senha incorretos' });
  expect(onUnauthorized).not.toHaveBeenCalled();
});

test('unknownToken_rejectsWith401_andCallsOnUnauthorized', async () => {
  const { api, session, onUnauthorized } = setup();
  session.token = 'mock-conta-que-sumiu';

  await expect(api.me()).rejects.toMatchObject({ status: 401 });
  expect(onUnauthorized).toHaveBeenCalledTimes(1);
});

test('sendMessage_phoneBeforePayment_rejectsWith422', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const conversations = await api.conversations('PROFESSIONAL');
  const open = conversations.find((c) => !c.contactUnlocked);
  const paid = conversations.find((c) => c.contactUnlocked);

  for (const text of ['Me liga: (65) 99118-1188', 'Chama no zap', 'Sou @joana', 'Tenho insta']) {
    await expect(api.sendMessage(open.id, text)).rejects.toMatchObject({
      status: 422,
      message: 'Telefone e redes sociais só aparecem depois do pagamento',
    });
  }
  await expect(api.sendMessage(open.id, 'Sei instalar tomada, 10 anos de prática')).resolves.toMatchObject({ mine: true });
  await expect(api.sendMessage(paid.id, 'Meu número é 65991181188')).resolves.toMatchObject({ mine: true });
});

test('messages_after_returnsOnlyNewOnes_andMarksAsRead', async () => {
  const { api, clock, signIn } = setup();
  await signIn('joana');
  const [conversation] = (await api.conversations()).filter((c) => c.unread > 0);
  const all = await api.messages(conversation.id);
  clock.now += MINUTE;
  const sent = await api.sendMessage(conversation.id, 'Combinado!');

  await expect(api.messages(conversation.id, all.at(-1).sentAt)).resolves.toEqual([sent]);
  expect((await api.conversations()).find((c) => c.id === conversation.id)).toMatchObject({ unread: 0, lastMessage: { text: 'Combinado!', mine: true } });
});

test('nearby_onlyMatchingJobs_nearestFirst_withoutAddress', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const nearby = await api.nearbyJobs();

  expect(nearby.length).toBeGreaterThan(1);
  expect(nearby.map((n) => n.distanceKm)).toEqual([...nearby.map((n) => n.distanceKm)].sort((a, b) => a - b));
  expect(nearby.map((n) => n.job.category.slug)).not.toContain('jardinagem');
  await expect(api.job(nearby[0].job.id)).resolves.toMatchObject({ myRole: 'VIEWER', addressText: null, payment: null, counterpartPhone: null });
});

test('apply_withoutProfessionalProfile_rejectsWith403', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const wall = byTitle(await api.myJobs(), 'Pintura do muro da frente');
  await signIn('claudia');

  await expect(api.apply(wall.id, '')).rejects.toMatchObject({ status: 403, message: 'Complete seu perfil de profissional para se candidatar' });
});

test('hire_thenPay_opensContactAndRefusesTheOthers', async () => {
  const context = setup();
  const { api, signIn } = context;
  const { job, application, pix } = await chooseMarcos(context, START + 48 * HOUR);

  expect(Date.parse(pix.expiresAt) - START).toBe(30 * MINUTE);
  await expect(api.hire(job.id, application.id)).rejects.toMatchObject({ status: 409, message: 'Já existe um pagamento em andamento para este pedido' });
  await api.devMarkPaid(pix.paymentId);

  await expect(api.job(job.id)).resolves.toMatchObject({
    status: 'HIRED', hiredProfessional: { name: 'Marcos O.' }, counterpartPhone: '65994017724',
    payment: { status: 'HELD', amount: 200, commission: 10, net: 190 },
  });
  await signIn('marcos');
  await expect(api.job(job.id)).resolves.toMatchObject({ myRole: 'PROFESSIONAL', addressText: 'Rua Rui Barbosa, 210', payment: null });
});

test('devMarkPaid_after30Min_rejectsWith409', async () => {
  const context = setup();
  const { api, clock } = context;
  const { job, application, pix } = await chooseMarcos(context, START + 48 * HOUR);
  clock.now += 30 * MINUTE;

  await expect(api.devMarkPaid(pix.paymentId)).rejects.toMatchObject({
    status: 409,
    message: 'Este Pix expirou. Escolha o profissional de novo para gerar outro.',
  });
  await expect(api.job(job.id)).resolves.toMatchObject({ status: 'OPEN', payment: { status: 'EXPIRED' } });
  await expect(api.hire(job.id, application.id)).resolves.toMatchObject({ amount: 200 });
});

test.each([
  ['cancelPreview_1hBefore_returns80Percent', 1 * HOUR, 80, 160, 40],
  ['cancelPreview_2hBefore_returns90Percent', 2 * HOUR, 90, 180, 20],
  ['cancelPreview_6hBefore_returns90Percent', 6 * HOUR, 90, 180, 20],
  ['cancelPreview_moreThan6hBefore_returnsAll', 6 * HOUR + MINUTE, 100, 200, 0],
])('%s', async (name, before, refundPercent, refunded, retained) => {
  const context = setup();
  const { api, clock } = context;
  const startsAt = START + 48 * HOUR;
  const { job, pix } = await chooseMarcos(context, startsAt);
  await api.devMarkPaid(pix.paymentId);
  clock.now = startsAt - before;

  await expect(api.cancelPreview(job.id)).resolves.toEqual({ refundPercent, refunded, retained });
});

test('cancel_1hBefore_paysTheRetainedPartToTheProfessional', async () => {
  const context = setup();
  const { api, clock, signIn } = context;
  const startsAt = START + 48 * HOUR;
  const { job, pix } = await chooseMarcos(context, startsAt);
  await api.devMarkPaid(pix.paymentId);
  clock.now = startsAt - HOUR;
  await api.cancelJob(job.id);

  await expect(api.job(job.id)).resolves.toMatchObject({ status: 'CANCELED', payment: { status: 'PARTIALLY_REFUNDED' } });
  await expect(api.cancelJob(job.id)).rejects.toMatchObject({ status: 409 });
  await signIn('marcos');
  await expect(api.wallet()).resolves.toMatchObject({ balance: 38, entries: [{ type: 'CANCELLATION_RETAINED', amount: 38, jobId: job.id }] });
});

test('checkin_followsTheDistanceRules', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const job = await api.job((await api.myApplications()).find((a) => a.job.status === 'HIRED').job.id);
  const north = (meters) => ({ lat: job.lat + meters / 111195, lng: job.lng, accuracy: 10 });

  await expect(api.checkin(job.id, north(420))).rejects.toMatchObject({ status: 422, message: 'Você está a mais de 300 m do local do serviço' });
  await expect(api.checkin(job.id, north(200))).rejects.toMatchObject({ status: 422, message: 'Tire uma foto do local para registrar a chegada' });
  await expect(api.checkin(job.id, {})).rejects.toMatchObject({ status: 422 });
  await expect(api.checkin(job.id, north(40))).resolves.toMatchObject({ method: 'GPS', distanceMeters: 40, photoStatus: null });
  await expect(api.job(job.id)).resolves.toMatchObject({ status: 'IN_PROGRESS' });
});

test('checkin_tooEarly_rejectsWith422', async () => {
  const context = setup();
  const { api, signIn } = context;
  const { job, pix } = await chooseMarcos(context, START + 2 * HOUR);
  await api.devMarkPaid(pix.paymentId);
  await signIn('marcos');

  await expect(api.checkin(job.id, { lat: job.lat, lng: job.lng, accuracy: 5 })).rejects.toMatchObject({ status: 422, message: 'O registro de chegada abre 1 hora antes do início' });
});

test('checkinPhoto_reachesTheClient_andIsAcceptedAfter15Min', async () => {
  const { api, clock, signIn } = setup();
  await signIn('joana');
  const { id } = (await api.myApplications()).find((a) => a.job.status === 'HIRED').job;
  await api.checkin(id, { photo: PHOTO });
  await signIn('claudia');
  const { checkin } = await api.job(id);
  expect(checkin).toMatchObject({ method: 'PHOTO', photoStatus: 'PENDING', distanceMeters: null });
  await expect(api.fileUrl(checkin.photoKey)).resolves.toBe(PHOTO.uri);
  await signIn('marcos');
  await expect(api.fileUrl(checkin.photoKey)).rejects.toMatchObject({ status: 403 });
  await signIn('claudia');
  clock.now += 15 * MINUTE;

  await expect(api.job(id)).resolves.toMatchObject({ status: 'IN_PROGRESS', checkin: { photoStatus: 'ACCEPTED' } });
});

test('finishConfirmAndReview_payTheProfessional', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const { balance } = await api.wallet();
  const job = await api.job((await api.myApplications()).find((a) => a.job.status === 'HIRED').job.id);
  await api.checkin(job.id, { lat: job.lat, lng: job.lng, accuracy: 5 });
  await api.finish(job.id);
  await signIn('claudia');
  await api.confirm(job.id);
  await api.review(job.id, { stars: 5, comment: 'Ótima' });
  await signIn('joana');

  await expect(api.job(job.id)).resolves.toMatchObject({ status: 'COMPLETED' });
  expect((await api.wallet()).balance).toBe(balance + 171);
  await expect(api.review(job.id, { stars: 5 })).rejects.toMatchObject({ status: 400 });
  await api.review(job.id, { stars: 5, jobMatchedDescription: true });
  await expect(api.review(job.id, { stars: 5, jobMatchedDescription: true })).rejects.toMatchObject({ status: 409 });
  await expect(api.withdraw(100000)).rejects.toMatchObject({ status: 422, message: 'Saldo insuficiente' });
  await expect(api.withdraw(0)).rejects.toMatchObject({ status: 422, message: 'Informe um valor maior que zero' });
});

test('dispute_keepsThePaymentHeld_evenAfter24h', async () => {
  const { api, clock, signIn } = setup();
  await signIn('joana');
  const job = await api.job((await api.myApplications()).find((a) => a.job.status === 'HIRED').job.id);
  await api.checkin(job.id, { lat: job.lat, lng: job.lng, accuracy: 5 });
  await api.finish(job.id);
  await signIn('claudia');
  await expect(api.dispute(job.id, 'INCOMPLETE', ' ')).rejects.toMatchObject({ status: 400 });
  await api.dispute(job.id, 'INCOMPLETE', 'Faltou um banheiro.');
  clock.now += 25 * HOUR;

  await expect(api.job(job.id)).resolves.toMatchObject({ status: 'DISPUTED', payment: { status: 'HELD' }, dispute: { status: 'OPEN' } });
  await signIn('joana');
  await api.respondDispute(job.id, 'Vou voltar para terminar.');
  await expect(api.respondDispute(job.id, 'De novo')).rejects.toMatchObject({ status: 409 });
});

test('notConfirmedFor24h_isConfirmedByItself', async () => {
  const { api, clock, signIn } = setup();
  await signIn('joana');
  const job = await api.job((await api.myApplications()).find((a) => a.job.status === 'HIRED').job.id);
  await api.checkin(job.id, { lat: job.lat, lng: job.lng, accuracy: 5 });
  await api.finish(job.id);
  clock.now += 24 * HOUR;

  await expect(api.job(job.id)).resolves.toMatchObject({ status: 'COMPLETED' });
});

test('severeReport_suspendsTheOtherSide', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const { id } = (await api.myApplications()).find((a) => a.job.status === 'HIRED').job;
  await api.report(id, 'THREAT', 'Gritou comigo.');
  await expect(api.report(id, 'OTHER', '')).rejects.toMatchObject({ status: 409 });
  await signIn('claudia');

  await expect(api.me()).resolves.toMatchObject({ canUseApp: false, suspension: { endsAt: null } });
  await expect(api.createJob(newJob(START + 48 * HOUR))).rejects.toMatchObject({ status: 403 });
});

test('professionalProfile_firstSave_letsTheAccountWork', async () => {
  const { api, signIn } = setup();
  await signIn('claudia');
  await expect(api.professionalProfile()).rejects.toMatchObject({ status: 404 });
  const profile = { skills: ['limpeza'], radiusKm: 5, lat: -15.6, lng: -56.1, availableDays: ['MONDAY'], bio: null };
  await expect(api.saveProfessionalProfile({ ...profile, availableDays: [] })).rejects.toMatchObject({ status: 400, fields: { availableDays: 'Marque pelo menos um dia' } });

  await expect(api.saveProfessionalProfile(profile)).resolves.toEqual(profile);
  expect((await api.me()).canWork).toBe(true);
});

test('me_showsPersonalDataWithTheCpfMasked', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const me = await api.me();

  expect(me).toMatchObject({ cpfMasked: '***.982.247-**', birthDate: '1991-03-14', address: { street: 'Rua Rui Barbosa', number: '210' } });
  expect(JSON.stringify(me)).not.toContain('52998224725');
});

test('saveSocial_invalidName_rejectsAndKeepsTheOldOne', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  await expect(api.saveSocial({ linkedin: 'joana-silva', instagram: 'joana..silva' })).rejects.toMatchObject({ status: 400 });
  expect(await api.publicProfile('joana')).toMatchObject({ linkedinUser: null, instagramUser: 'joanadasilva.faxina' });
});

test('publicProfile_neverShowsPrivateData', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  const { id } = await api.me();
  await api.saveSocial({ linkedin: 'https://www.linkedin.com/in/joana-silva/', instagram: '@joana' });
  const profile = await api.publicProfile(id);

  expect(profile).toMatchObject({ name: 'Joana da Silva', linkedinUser: 'joana-silva', instagramUser: 'joana', asProfessional: { average: 4.9 } });
  for (const field of ['cpf', 'phone', 'email', 'address', 'password']) expect(profile).not.toHaveProperty(field);
  expect((await api.reviews(id)).reviews.length).toBeGreaterThan(0);
});

test('returnedData_doesNotChangeTheState', async () => {
  const { api, signIn } = setup();
  await signIn('joana');
  (await api.myJobs())[0].title = 'Mudado na tela';

  expect((await api.myJobs())[0].title).not.toBe('Mudado na tela');
});

test('fixtures_useCuiabaTime', async () => {
  const { api, signIn } = setup();
  await signIn('joana');

  expect(byTitle(await api.myJobs(), 'Pintura do muro da frente')).toMatchObject({
    status: 'OPEN', price: 220, startsAt: cuiabaIso({ year: 2026, month: 12, day: 12, hour: 7 }),
  });
});
