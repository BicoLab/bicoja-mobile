import { cuiabaParts, onlyDigits } from '../format';
import { ApiError } from './ApiError';

// A API simulada: as mesmas funções do `httpApi`, com dados em memória e as regras do backend que
// as telas precisam ver (docs/API.md e docs/DESIGN.md, seção 5.6, do backend).

const MINUTE = 60000;
const HOUR = 60 * MINUTE;
const PIX_VALIDITY = 30 * MINUTE;
const PHOTO_REVIEW_TIME = 15 * MINUTE;
const CONFIRMATION_TIME = 24 * HOUR;
const COMMISSION_RATE = 0.05;
const MINIMUM_AGE = 18;

const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const PAID_STATUSES = ['HIRED', 'IN_PROGRESS', 'AWAITING_CONFIRMATION', 'DISPUTED', 'COMPLETED'];
const SEVERE_REASONS = { THREAT: 'Ameaça ou agressão', HARASSMENT: 'Assédio', THEFT_OR_DAMAGE: 'Furto ou dano de propósito' };

// O mesmo filtro do backend: "insta" só conta sozinho ou em "instagram", para aceitar "instalar".
const PHONE = /(\d[\s.\-()]*){8,}/;
const SOCIAL = /whats|zap|wpp|insta(gram|(?![a-zà-ÿ]))|@\w{3,}/i;
const hasContact = (text) => PHONE.test(text) || SOCIAL.test(text);

const round = (value, places) => Number(value.toFixed(places));
const cents = (value) => round(value, 2);
const isBlank = (text) => !text?.trim();
const time = (iso) => Date.parse(iso);

const badRequest = (message, fields) => new ApiError(400, message, fields);
const forbidden = (message) => new ApiError(403, message);
const notFound = (message) => new ApiError(404, message);
const conflict = (message) => new ApiError(409, message);
const refused = (message) => new ApiError(422, message);

function requireFields(fields) {
  const wrong = Object.fromEntries(Object.entries(fields).filter(([, message]) => message));
  if (Object.keys(wrong).length) throw badRequest('Dados inválidos', wrong);
}

function find(list, id, message) {
  const item = list.find((candidate) => candidate.id === id);
  if (!item) throw notFound(message);
  return item;
}

function meters(a, b) {
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

function ageOn(birthDate, now) {
  const [year, month, day] = birthDate.split('-').map(Number);
  const today = cuiabaParts(now);
  const hadBirthday = today.month > month || (today.month === month && today.day >= day);
  return today.year - year - (hadBirthday ? 0 : 1);
}

// "Cláudia Martins" → "Cláudia M."
function shortName(name) {
  const names = name.trim().split(/\s+/);
  return names.length === 1 ? names[0] : `${names[0]} ${names.at(-1)[0]}.`;
}

const personRef = ({ id, name }) => ({ id, name: shortName(name) });

// Do link inteiro ou do nome, fica só o nome de usuário.
const socialUser = (text) => (isBlank(text) ? null : text.trim().replace(/^@/, '').replace(/^.*\.com\/(in\/)?/i, '').replace(/[/?#].*$/, ''));

const noRating = () => ({ average: null, count: 0, completedJobs: 0 });

function addStars(summary, stars) {
  const count = summary.count + 1;
  return { ...summary, count, average: round(((summary.average ?? 0) * summary.count + stars) / count, 1) };
}

export function mockApi(state, { getToken, onUnauthorized, now = Date.now, delayMs = 0 }) {
  let lastId = 0;
  const newId = (kind) => `${kind}-novo-${++lastId}`;
  const nowIso = () => new Date(now()).toISOString();

  // ---------- Quem está usando ----------

  function currentUser() {
    const user = state.users.find(({ id }) => getToken() === `mock-${id}`);
    if (!user) {
      onUnauthorized();
      throw new ApiError(401, 'Sua sessão terminou. Entre de novo.');
    }
    return user;
  }

  const canUseApp = (user) => ['PENDING_REVIEW', 'APPROVED'].includes(user.status) && !user.suspension;

  function requireActive(user) {
    if (user.status === 'PENDING_DOCUMENTS') throw forbidden('Envie seu documento e sua selfie para usar o app');
    if (user.status === 'REJECTED') throw forbidden('Seu cadastro foi devolvido. Veja o motivo e envie os documentos de novo');
    if (user.status === 'CLOSED') throw forbidden('Esta conta foi encerrada');
    if (user.suspension) throw forbidden('Sua conta está suspensa');
  }

  function requireProfile(user) {
    if (!user.profile) throw forbidden('Complete seu perfil de profissional para se candidatar');
  }

  const findUser = (id) => find(state.users, id, 'Usuário não encontrado');

  // ---------- Pedidos ----------

  const findJob = (id) => find(state.jobs, id, 'Pedido não encontrado');

  function roleIn(job, user) {
    if (job.clientId === user.id) return 'CLIENT';
    return job.hiredId === user.id ? 'PROFESSIONAL' : 'VIEWER';
  }

  function jobAs(id, role, message) {
    const job = findJob(id);
    if (roleIn(job, currentUser()) !== role) throw forbidden(message);
    return job;
  }

  function requireOpen(job) {
    if (job.status !== 'OPEN') throw conflict('Este pedido não está mais aberto');
  }

  const categoryOf = (slug) => state.categories.find((category) => category.slug === slug);
  const skillNames = (user) => (user.profile?.skills ?? []).map((slug) => categoryOf(slug).name);

  const jobSummary = (job) => ({
    id: job.id,
    code: job.code,
    title: job.title,
    category: categoryOf(job.categorySlug),
    neighborhood: job.neighborhood,
    startsAt: job.startsAt,
    deadlineAt: job.deadlineAt,
    price: job.price,
    status: job.status,
  });

  function jobDetail(job, user) {
    const role = roleIn(job, user);
    const paid = PAID_STATUSES.includes(job.status);
    const client = findUser(job.clientId);
    const hired = job.hiredId && findUser(job.hiredId);
    const mine = state.applications.find((a) => a.jobId === job.id && a.professionalId === user.id);
    const payment = role === 'CLIENT' && lastPayment(job.id);
    return {
      ...jobSummary(job),
      description: job.description,
      tasks: job.tasks,
      lat: job.lat,
      lng: job.lng,
      addressText: role === 'CLIENT' || (role === 'PROFESSIONAL' && paid) ? job.addressText : null,
      client: personRef(client),
      hiredProfessional: hired ? personRef(hired) : null,
      counterpartPhone: paid && role !== 'VIEWER' ? (role === 'CLIENT' ? hired : client).phone : null,
      myRole: role,
      myApplication: mine ? { id: mine.id, status: mine.status, conversationId: mine.conversationId } : null,
      payment: payment ? paymentView(payment) : null,
      checkin: role === 'VIEWER' ? null : job.checkin,
      dispute: role === 'VIEWER' ? null : job.dispute,
      applicantsCount: state.applications.filter((a) => a.jobId === job.id).length,
    };
  }

  // ---------- Pagamento e carteira ----------

  const lastPayment = (jobId) => state.payments.findLast((payment) => payment.jobId === jobId);
  const paymentView = ({ id, status, amount, commission, net, pixCode, expiresAt }) => ({ id, status, amount, commission, net, pixCode, expiresAt });

  const entriesOf = (userId) => state.walletEntries.filter((entry) => entry.userId === userId);
  const balanceOf = (userId) => cents(entriesOf(userId).reduce((total, entry) => total + entry.amount, 0));

  function addEntry(userId, type, amount, jobId, status = null) {
    state.walletEntries.push({ id: newId('lancamento'), userId, type, amount, jobId, status, at: nowIso() });
  }

  function complete(job) {
    const payment = lastPayment(job.id);
    job.status = 'COMPLETED';
    payment.status = 'RELEASED';
    addEntry(job.hiredId, 'JOB_PAYMENT', payment.net, job.id);
    findUser(job.hiredId).asProfessional.completedJobs += 1;
    findUser(job.clientId).asClient.completedJobs += 1;
  }

  function refundPercent(job) {
    if (job.status === 'OPEN') return 0;
    if (job.status === 'IN_PROGRESS') return 50;
    if (job.status !== 'HIRED') throw conflict('Este pedido não pode mais ser cancelado');
    const notice = time(job.startsAt) - now();
    if (notice > 6 * HOUR) return 100;
    return notice >= 2 * HOUR ? 90 : 80;
  }

  function cancellation(job) {
    const percent = refundPercent(job);
    const amount = job.status === 'OPEN' ? 0 : job.price;
    const refunded = cents((amount * percent) / 100);
    return { refundPercent: percent, refunded, retained: cents(amount - refunded) };
  }

  const clientJobToCancel = (id) => jobAs(id, 'CLIENT', 'Só quem publicou o pedido pode cancelar');

  // ---------- Mensagens ----------

  const messagesOf = (conversationId) => state.messages.filter((message) => message.conversationId === conversationId);
  const messageView = (message, user) => ({ id: message.id, mine: message.senderId === user.id, text: message.text, sentAt: message.sentAt });

  function isUnlocked(conversation) {
    const job = findJob(conversation.jobId);
    return job.hiredId === conversation.professionalId && PAID_STATUSES.includes(job.status);
  }

  function conversationOf(id, user) {
    const conversation = find(state.conversations, id, 'Conversa não encontrada');
    const members = [conversation.professionalId, findJob(conversation.jobId).clientId];
    if (!members.includes(user.id)) throw forbidden('Você não participa desta conversa');
    return conversation;
  }

  function requireAllowedText(text) {
    if (hasContact(text)) throw refused('Telefone e redes sociais só aparecem depois do pagamento');
  }

  function addMessage(conversationId, user, text) {
    const message = { id: newId('mensagem'), conversationId, senderId: user.id, text: text.trim(), sentAt: nowIso(), read: false };
    state.messages.push(message);
    return messageView(message, user);
  }

  function conversationView(conversation, user) {
    const job = findJob(conversation.jobId);
    const role = conversation.professionalId === user.id ? 'PROFESSIONAL' : 'CLIENT';
    const other = findUser(role === 'CLIENT' ? conversation.professionalId : job.clientId);
    const messages = messagesOf(conversation.id);
    const last = messages.at(-1);
    const contactUnlocked = isUnlocked(conversation);
    return {
      id: conversation.id,
      role,
      job: { id: job.id, title: job.title, price: job.price, startsAt: job.startsAt, status: job.status },
      other: personRef(other),
      lastMessage: last ? { text: last.text, sentAt: last.sentAt, mine: last.senderId === user.id } : null,
      unread: messages.filter((message) => message.senderId !== user.id && !message.read).length,
      contactUnlocked,
      otherPhone: contactUnlocked ? other.phone : null,
    };
  }

  // ---------- Regras que dependem do tempo: no backend, uma tarefa roda a cada minuto ----------

  function runTimeouts() {
    for (const payment of state.payments) {
      if (payment.status === 'AWAITING_PAYMENT' && now() >= time(payment.expiresAt)) payment.status = 'EXPIRED';
    }
    for (const job of state.jobs) {
      if (job.status === 'HIRED' && job.checkin?.photoStatus === 'PENDING' && now() - time(job.checkin.at) >= PHOTO_REVIEW_TIME) acceptPhoto(job);
      if (job.status === 'AWAITING_CONFIRMATION' && now() - time(job.finishedAt) >= CONFIRMATION_TIME) complete(job);
    }
  }

  function acceptPhoto(job) {
    job.checkin.photoStatus = 'ACCEPTED';
    job.status = 'IN_PROGRESS';
  }

  function meView(user) {
    const { id, name, email, phone, status, rejectionReason, suspension } = user;
    return { id, name, email, phone, status, rejectionReason, canUseApp: canUseApp(user), canWork: Boolean(user.profile), admin: false, suspension };
  }

  const handlers = {
    register({ name, cpf, birthDate, phone, email, password, address }) {
      requireFields({
        name: isBlank(name) && 'Informe seu nome',
        birthDate: !birthDate && 'Informe sua data de nascimento',
        password: (password ?? '').length < 8 && 'A senha precisa ter pelo menos 8 caracteres',
        address: !address && 'Informe seu endereço',
      });
      if (ageOn(birthDate, now()) < MINIMUM_AGE) throw refused('É preciso ter 18 anos ou mais para usar o app.');
      const newEmail = email.trim().toLowerCase();
      if (state.users.some((user) => user.cpf === onlyDigits(cpf))) throw conflict('CPF já cadastrado');
      if (state.users.some((user) => user.email === newEmail)) throw conflict('E-mail já cadastrado');
      const user = {
        id: newId('pessoa'), name: name.trim(), cpf: onlyDigits(cpf), birthDate, phone, email: newEmail, password, address,
        status: 'PENDING_DOCUMENTS', rejectionReason: null, suspension: null, documents: [], memberSince: nowIso().slice(0, 7),
        profile: null, linkedinUser: null, instagramUser: null,
        asProfessional: noRating(), asClient: noRating(),
      };
      state.users.push(user);
      return meView(user);
    },

    login(email, password) {
      const user = state.users.find((candidate) => candidate.email === email.trim().toLowerCase() && candidate.password === password);
      if (!user) throw new ApiError(401, 'E-mail ou senha incorretos');
      return { token: `mock-${user.id}` };
    },

    me: () => meView(currentUser()),

    status() {
      const user = currentUser();
      return { status: user.status, rejectionReason: user.rejectionReason, canUseApp: canUseApp(user), documents: user.documents };
    },

    uploadDocument(type, photo) {
      const user = currentUser();
      if (!photo?.uri) throw badRequest('Envie uma foto em JPEG ou PNG');
      if (!user.documents.includes(type)) user.documents.push(type);
      const complete = user.documents.includes('SELFIE') && user.documents.some((sent) => sent !== 'SELFIE');
      if (complete && ['PENDING_DOCUMENTS', 'REJECTED'].includes(user.status)) {
        user.status = 'PENDING_REVIEW';
        user.rejectionReason = null;
      }
    },

    fileUrl(key) {
      const user = currentUser();
      const job = state.jobs.find((candidate) => candidate.checkin?.photoKey === key);
      if (!job || roleIn(job, user) === 'VIEWER') throw forbidden('Você não tem acesso a este arquivo');
      return state.files[key];
    },

    categories() {
      currentUser();
      return state.categories;
    },

    professionalProfile() {
      const { profile } = currentUser();
      if (!profile) throw notFound('Perfil profissional não encontrado');
      return profile;
    },

    saveProfessionalProfile({ skills = [], radiusKm, lat, lng, availableDays = [], bio = null }) {
      const user = currentUser();
      requireFields({
        skills: !skills.length && 'Marque pelo menos um serviço',
        radiusKm: !(radiusKm >= 1 && radiusKm <= 50) && 'A distância precisa ser de 1 a 50 km',
        lat: lat == null && 'Informe o local de trabalho',
        lng: lng == null && 'Informe o local de trabalho',
        availableDays: !availableDays.length && 'Marque pelo menos um dia',
      });
      user.profile = { skills, radiusKm, lat, lng, availableDays, bio };
      return user.profile;
    },

    saveSocial({ linkedin, instagram }) {
      Object.assign(currentUser(), { linkedinUser: socialUser(linkedin), instagramUser: socialUser(instagram) });
    },

    publicProfile(id) {
      currentUser();
      const user = findUser(id);
      const { name, memberSince, linkedinUser, instagramUser, asProfessional, asClient } = user;
      return { id, name, neighborhood: user.address.neighborhood, memberSince, skills: skillNames(user), linkedinUser, instagramUser, asProfessional, asClient };
    },

    reviews(id) {
      currentUser();
      const { asClient, asProfessional } = findUser(id);
      const reviews = state.reviews
        .filter((review) => review.targetId === id)
        .map(({ stars, comment, authorName, jobTitle, side, at }) => ({ stars, comment, authorName, jobTitle, side, at }))
        .sort((a, b) => time(b.at) - time(a.at));
      return { asClient, asProfessional, reviews };
    },

    createJob(values) {
      const user = currentUser();
      requireActive(user);
      requireFields({
        categorySlug: !categoryOf(values.categorySlug) && 'Escolha o tipo de serviço',
        title: isBlank(values.title) && 'Escreva um título',
        description: isBlank(values.description) && 'Descreva o serviço',
        addressText: isBlank(values.addressText) && 'Informe o endereço',
        neighborhood: isBlank(values.neighborhood) && 'Informe o bairro',
        lat: values.lat == null && 'Marque o local no mapa',
        price: !(values.price > 0) && 'O valor precisa ser maior que zero',
      });
      if (!(time(values.startsAt) > now())) throw badRequest('O início precisa ser no futuro');
      if (!(time(values.deadlineAt) > time(values.startsAt))) throw badRequest('O prazo precisa ser depois do início');
      const { categorySlug, title, description, tasks = [], startsAt, deadlineAt, addressText, neighborhood, lat, lng, price } = values;
      const job = {
        id: newId('pedido'), code: `S-${20600 + lastId}`, clientId: user.id, categorySlug, title, description, tasks, startsAt, deadlineAt,
        addressText, neighborhood, lat, lng, price, status: 'OPEN', hiredId: null, finishedAt: null, checkin: null, dispute: null, createdAt: nowIso(),
      };
      state.jobs.push(job);
      return jobDetail(job, user);
    },

    myJobs() {
      const user = currentUser();
      return state.jobs
        .filter((job) => job.clientId === user.id)
        .sort((a, b) => time(b.createdAt) - time(a.createdAt))
        .map(jobSummary);
    },

    nearbyJobs() {
      const user = currentUser();
      requireActive(user);
      requireProfile(user);
      const { skills, radiusKm, availableDays } = user.profile;
      return state.jobs
        .filter((job) => job.status === 'OPEN' && job.clientId !== user.id && skills.includes(job.categorySlug)
          && availableDays.includes(WEEKDAYS[cuiabaParts(job.startsAt).weekday]))
        .map((job) => ({ job, km: meters(user.profile, job) / 1000 }))
        .filter(({ km }) => km <= radiusKm)
        .sort((a, b) => a.km - b.km)
        .map(({ job, km }) => ({ job: jobSummary(job), distanceKm: round(km, 1) }));
    },

    job(id) {
      const user = currentUser();
      const job = findJob(id);
      if (roleIn(job, user) === 'VIEWER') {
        if (job.status !== 'OPEN') throw forbidden('Você não tem acesso a este pedido');
        requireActive(user);
        requireProfile(user);
      }
      return jobDetail(job, user);
    },

    cancelPreview: (id) => cancellation(clientJobToCancel(id)),

    cancelJob(id) {
      const job = clientJobToCancel(id);
      const result = cancellation(job);
      if (job.status !== 'OPEN') {
        lastPayment(id).status = result.retained ? 'PARTIALLY_REFUNDED' : 'REFUNDED';
        if (result.retained) addEntry(job.hiredId, 'CANCELLATION_RETAINED', cents(result.retained * (1 - COMMISSION_RATE)), id);
      }
      job.status = 'CANCELED';
      return result;
    },

    apply(id, message) {
      const user = currentUser();
      requireActive(user);
      requireProfile(user);
      const job = findJob(id);
      if (job.clientId === user.id) throw refused('Você não pode se candidatar ao seu próprio pedido');
      requireOpen(job);
      if (state.applications.some((a) => a.jobId === id && a.professionalId === user.id)) throw conflict('Você já se candidatou a este pedido');
      if (!isBlank(message)) requireAllowedText(message);
      const conversation = { id: newId('conversa'), jobId: id, professionalId: user.id, createdAt: nowIso() };
      const application = { id: newId('candidatura'), jobId: id, professionalId: user.id, status: 'APPLIED', conversationId: conversation.id, createdAt: nowIso() };
      state.conversations.push(conversation);
      state.applications.push(application);
      if (!isBlank(message)) addMessage(conversation.id, user, message);
      return { id: application.id, status: application.status, conversationId: conversation.id };
    },

    applications(jobId) {
      const job = jobAs(jobId, 'CLIENT', 'Só quem publicou o pedido pode ver os candidatos');
      return state.applications.filter((a) => a.jobId === jobId).map(({ id, status, professionalId, conversationId }) => {
        const professional = findUser(professionalId);
        return {
          id,
          status,
          professional: { ...personRef(professional), neighborhood: professional.address.neighborhood },
          asProfessional: professional.asProfessional,
          distanceKm: round(meters(professional.profile, job) / 1000, 1),
          skills: skillNames(professional),
          firstMessage: messagesOf(conversationId).find((message) => message.senderId === professionalId)?.text ?? null,
          conversationId,
        };
      });
    },

    myApplications() {
      const user = currentUser();
      return state.applications
        .filter((a) => a.professionalId === user.id)
        .sort((a, b) => time(b.createdAt) - time(a.createdAt))
        .map(({ id, status, jobId, conversationId }) => ({ id, status, job: jobSummary(findJob(jobId)), conversationId }));
    },

    hire(jobId, applicationId) {
      const job = jobAs(jobId, 'CLIENT', 'Só quem publicou o pedido pode contratar');
      requireActive(currentUser());
      requireOpen(job);
      const chosen = find(state.applications.filter((a) => a.jobId === jobId), applicationId, 'Candidatura não encontrada');
      if (!canUseApp(findUser(chosen.professionalId))) throw forbidden('Este profissional não pode ser contratado no momento');
      if (lastPayment(jobId)?.status === 'AWAITING_PAYMENT') throw conflict('Já existe um pagamento em andamento para este pedido');
      const id = newId('pagamento');
      const commission = cents(job.price * COMMISSION_RATE);
      const payment = {
        id, jobId, applicationId, amount: job.price, commission, net: cents(job.price - commission), status: 'AWAITING_PAYMENT',
        pixCode: `PIX-SIMULADO-${id}`, expiresAt: new Date(now() + PIX_VALIDITY).toISOString(), createdAt: nowIso(),
      };
      state.payments.push(payment);
      return { paymentId: id, pixCode: payment.pixCode, expiresAt: payment.expiresAt, amount: payment.amount };
    },

    devMarkPaid(paymentId) {
      currentUser();
      const payment = find(state.payments, paymentId, 'Pagamento não encontrado');
      const job = findJob(payment.jobId);
      if (payment.status === 'EXPIRED') throw conflict('Este Pix expirou. Escolha o profissional de novo para gerar outro.');
      if (payment.status !== 'AWAITING_PAYMENT') throw conflict('Este Pix já foi pago');
      requireOpen(job);
      payment.status = 'HELD';
      job.status = 'HIRED';
      for (const application of state.applications.filter((a) => a.jobId === job.id)) {
        const chosen = application.id === payment.applicationId;
        application.status = chosen ? 'ACCEPTED' : 'REJECTED';
        if (chosen) job.hiredId = application.professionalId;
      }
    },

    checkin(jobId, { lat, lng, accuracy, photo }) {
      const job = jobAs(jobId, 'PROFESSIONAL', 'Só o profissional contratado pode registrar a chegada');
      if (job.status !== 'HIRED') throw conflict('Este pedido não está aguardando a chegada do profissional');
      if (now() < time(job.startsAt) - HOUR) throw refused('O registro de chegada abre 1 hora antes do início');
      if (now() > time(job.deadlineAt)) throw refused('O prazo deste serviço já terminou');
      if (job.checkin?.photoStatus === 'PENDING') throw conflict('A foto de chegada já foi enviada. Aguarde a resposta do contratante.');
      const distance = lat == null || lng == null ? null : Math.round(meters({ lat, lng }, job));
      const precise = distance != null && accuracy != null && accuracy <= 100;
      if (precise && distance > 300) throw refused('Você está a mais de 300 m do local do serviço');
      const byGps = precise && distance <= 100;
      if (!byGps && !photo) throw refused('Tire uma foto do local para registrar a chegada');

      const photoKey = byGps ? null : newId('chegada');
      if (photoKey) state.files[photoKey] = photo.uri;
      job.checkin = { method: byGps ? 'GPS' : 'PHOTO', distanceMeters: distance, photoKey, photoStatus: byGps ? null : 'PENDING', at: nowIso() };
      if (byGps) job.status = 'IN_PROGRESS';
      const { method, distanceMeters, photoStatus, at } = job.checkin;
      return { method, distanceMeters, photoStatus, at };
    },

    reviewCheckinPhoto(jobId, accept) {
      const job = jobAs(jobId, 'CLIENT', 'Só quem publicou o pedido pode avaliar a foto de chegada');
      if (job.status !== 'HIRED' || job.checkin?.photoStatus !== 'PENDING') throw conflict('Não há foto de chegada aguardando resposta');
      if (accept) acceptPhoto(job);
      else job.checkin.photoStatus = 'REJECTED';
    },

    finish(id) {
      const job = jobAs(id, 'PROFESSIONAL', 'Só o profissional contratado pode concluir o serviço');
      if (job.status !== 'IN_PROGRESS') throw conflict('Este serviço não está em andamento');
      job.status = 'AWAITING_CONFIRMATION';
      job.finishedAt = nowIso();
    },

    confirm(id) {
      const job = jobAs(id, 'CLIENT', 'Só quem publicou o pedido pode confirmar');
      if (job.status !== 'AWAITING_CONFIRMATION') throw conflict('Este serviço não está aguardando confirmação');
      complete(job);
    },

    dispute(id, reason, description) {
      const job = jobAs(id, 'CLIENT', 'Só quem publicou o pedido pode contestar');
      if (job.status !== 'AWAITING_CONFIRMATION') throw conflict('O prazo para contestar terminou');
      if (isBlank(description)) throw badRequest('Escreva o que aconteceu para a equipe analisar.');
      job.status = 'DISPUTED';
      job.dispute = { id: newId('contestacao'), reason, description: description.trim(), professionalResponse: null, status: 'OPEN', decision: null };
    },

    respondDispute(id, text) {
      const { dispute } = jobAs(id, 'PROFESSIONAL', 'Só o profissional contratado pode responder');
      if (dispute?.status !== 'OPEN' || dispute.professionalResponse) throw conflict('Esta contestação não aceita mais resposta');
      if (isBlank(text)) throw badRequest('Escreva a resposta');
      dispute.professionalResponse = text.trim();
    },

    review(id, { stars, jobMatchedDescription, comment }) {
      const user = currentUser();
      const job = findJob(id);
      const role = roleIn(job, user);
      if (role === 'VIEWER') throw forbidden('Você não participou deste pedido');
      if (job.status !== 'COMPLETED') throw conflict('Só dá para avaliar depois que o serviço termina');
      if (state.reviews.some((review) => review.jobId === id && review.authorId === user.id)) throw conflict('Você já avaliou este pedido');
      requireFields({
        stars: !(stars >= 1 && stars <= 5) && 'Dê uma nota de 1 a 5',
        jobMatchedDescription: role === 'PROFESSIONAL' && jobMatchedDescription == null && 'Responda se o anúncio conferia',
      });
      const [target, side, summary] = role === 'CLIENT'
        ? [findUser(job.hiredId), 'AS_PROFESSIONAL', 'asProfessional']
        : [findUser(job.clientId), 'AS_CLIENT', 'asClient'];
      target[summary] = addStars(target[summary], stars);
      state.reviews.push({
        jobId: id, authorId: user.id, targetId: target.id, side, stars, comment: comment?.trim() || null,
        authorName: shortName(user.name), jobTitle: job.title, at: nowIso(),
      });
    },

    report(id, reason, description) {
      const user = currentUser();
      const job = findJob(id);
      const role = roleIn(job, user);
      if (role === 'VIEWER') throw forbidden('Você não participou deste pedido');
      if (!job.hiredId) throw conflict('Só dá para denunciar depois da contratação');
      if (state.reports.some((report) => report.jobId === id && report.reporterId === user.id)) throw conflict('Você já denunciou esta pessoa neste pedido');
      state.reports.push({ jobId: id, reporterId: user.id, reason, description });
      const other = findUser(role === 'CLIENT' ? job.hiredId : job.clientId);
      if (SEVERE_REASONS[reason]) other.suspension = { reason: SEVERE_REASONS[reason], endsAt: null };
    },

    conversations(role) {
      const user = currentUser();
      const lastActivity = (conversation) => time(messagesOf(conversation.id).at(-1)?.sentAt ?? conversation.createdAt);
      return state.conversations
        .filter((c) => c.professionalId === user.id || findJob(c.jobId).clientId === user.id)
        .sort((a, b) => lastActivity(b) - lastActivity(a))
        .map((conversation) => conversationView(conversation, user))
        .filter((view) => !role || view.role === role);
    },

    messages(conversationId, after) {
      const user = currentUser();
      conversationOf(conversationId, user);
      const found = messagesOf(conversationId).filter((message) => !after || time(message.sentAt) > time(after));
      for (const message of found) {
        if (message.senderId !== user.id) message.read = true;
      }
      return found.map((message) => messageView(message, user));
    },

    sendMessage(conversationId, text) {
      const user = currentUser();
      const conversation = conversationOf(conversationId, user);
      requireFields({ text: isBlank(text) && 'Escreva a mensagem' });
      if (!isUnlocked(conversation)) {
        requireActive(user);
        requireAllowedText(text);
      }
      return addMessage(conversationId, user, text);
    },

    wallet() {
      const user = currentUser();
      const entries = entriesOf(user.id)
        .map(({ id, type, amount, jobId, status, at }) => ({ id, type, amount, jobId, status, at }))
        .sort((a, b) => time(b.at) - time(a.at));
      return { balance: balanceOf(user.id), entries };
    },

    withdraw(amount) {
      const user = currentUser();
      if (!(amount > 0)) throw refused('Informe um valor maior que zero');
      if (amount > balanceOf(user.id)) throw refused('Saldo insuficiente');
      addEntry(user.id, 'PIX_WITHDRAWAL', -amount, null, 'PAID');
    },
  };

  // Como numa resposta de verdade: demora um pouco e devolve uma cópia, nunca o estado de dentro.
  const respond = (handler) => async (...args) => {
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    runTimeouts();
    const result = handler(...args);
    return result === undefined ? null : JSON.parse(JSON.stringify(result));
  };
  return Object.fromEntries(Object.entries(handlers).map(([name, handler]) => [name, respond(handler)]));
}
