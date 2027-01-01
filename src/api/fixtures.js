import { cuiabaIso, cuiabaParts } from '../format';

// Dados de demonstração, com as pessoas e os pedidos das telas de exemplo do design system.
// As datas partem do momento em que o app abre, para a demonstração valer em qualquer dia.
// `createFixtures()` devolve uma cópia nova a cada chamada: o mockApi altera esse estado.

export const DEMO_PASSWORD = 'senha-demo-123';

const MINUTE = 60000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const [THURSDAY, FRIDAY, SATURDAY] = [4, 5, 6];

const CATEGORIES = [
  ['limpeza', 'Limpeza'],
  ['jardinagem', 'Jardinagem'],
  ['bar-restaurante', 'Bar e restaurante'],
  ['eventos', 'Eventos'],
  ['pintura', 'Pintura'],
  ['ajudante-obra', 'Ajudante de obra'],
  ['eletricista', 'Eletricista'],
  ['encanador', 'Encanador'],
  ['montagem-moveis', 'Montagem de móveis'],
  ['baba', 'Babá'],
  ['cozinheiro', 'Cozinheiro'],
];

const WEEKDAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
const EVERY_DAY = [...WEEKDAYS, 'SATURDAY', 'SUNDAY'];

const rating = (average, count) => ({ average, count, completedJobs: count });
const none = () => rating(null, 0);

function user(id, name, neighborhood, cpf, phone, birthDate, asProfessional, asClient, extra = {}) {
  return {
    id,
    name,
    email: `${id}@bicoja.dev`,
    password: DEMO_PASSWORD,
    cpf,
    phone,
    birthDate,
    address: { cep: '78000-000', street: 'Rua Principal', number: '100', complement: null, neighborhood, city: 'Cuiabá', state: 'MT' },
    status: 'APPROVED',
    rejectionReason: null,
    suspension: null,
    documents: ['RG', 'SELFIE'],
    memberSince: '2026-10',
    profile: null,
    linkedinUser: null,
    instagramUser: null,
    asProfessional,
    asClient,
    ...extra,
  };
}

const works = (skills, radiusKm, lat, lng, availableDays) => ({ skills, radiusKm, lat, lng, availableDays, bio: null });

export function createFixtures(now) {
  const at = (offset) => new Date(now + offset).toISOString();

  // O próximo dia da semana pedido, sempre depois de hoje, na hora de Cuiabá.
  function next(weekday, hour) {
    const ahead = (weekday - cuiabaParts(now).weekday + 6) % 7 + 1;
    return cuiabaIso({ ...cuiabaParts(now + ahead * DAY), hour, minute: 0 });
  }

  const job = (id, number, clientId, categorySlug, title, price, startsAt, hours, place, extra = {}) => ({
    id,
    code: `S-${number}`,
    clientId,
    categorySlug,
    title,
    price,
    startsAt,
    deadlineAt: new Date(Date.parse(startsAt) + hours * HOUR).toISOString(),
    description: title,
    tasks: [],
    ...place,
    status: 'OPEN',
    hiredId: null,
    finishedAt: null,
    checkin: null,
    dispute: null,
    createdAt: at(-2 * DAY),
    ...extra,
  });

  const payment = (id, jobId, applicationId, amount, status) => ({
    id,
    jobId,
    applicationId,
    amount,
    commission: amount * 0.05,
    net: amount * 0.95,
    status,
    pixCode: `PIX-SIMULADO-${id}`,
    expiresAt: at(-DAY + 30 * MINUTE),
    createdAt: at(-DAY),
  });

  const application = (id, jobId, professionalId, status = 'APPLIED') => ({
    id,
    jobId,
    professionalId,
    status,
    conversationId: `conversa-${id}`,
    createdAt: at(-DAY),
  });

  const applications = [
    application('muro-marcos', 'muro', 'marcos'),
    application('muro-diego', 'muro', 'diego'),
    application('faxina-joana', 'faxina', 'joana', 'ACCEPTED'),
    application('festa-joana', 'festa', 'joana'),
    application('torneira-edson', 'torneira', 'edson', 'ACCEPTED'),
  ];

  // [conversa, quem mandou, texto, há quanto tempo, já lida]
  const messages = [
    ['conversa-muro-marcos', 'marcos', 'Boa tarde. O muro tem uns 12 metros? Se quiser, eu levo o rolo e a bandeja. A tinta fica por sua conta.', 18 * HOUR, true],
    ['conversa-muro-marcos', 'joana', 'Tem uns 12 metros, sim. A tinta já está comprada.', 17 * HOUR, true],
    ['conversa-faxina-joana', 'claudia', 'Oi, Joana! Obrigada por aceitar. Os produtos de limpeza ficam na área de serviço.', 13 * HOUR, true],
    ['conversa-faxina-joana', 'joana', 'Oi, Cláudia! Combinado. Chego no horário.', 12 * HOUR, true],
    ['conversa-faxina-joana', 'claudia', 'Se eu não estiver, pode pegar a chave com o porteiro, o Seu Antônio.', 40 * MINUTE, false],
    ['conversa-festa-joana', 'juliano', 'Oi! Você já trabalhou servindo com bandeja? A festa é para 40 pessoas.', 20 * MINUTE, false],
  ].map(([conversationId, senderId, text, ago, read], index) => ({ id: `mensagem-${index + 1}`, conversationId, senderId, text, sentAt: at(-ago), read }));

  const walletEntry = (id, userId, type, amount, jobId, daysAgo, status = null) => ({ id, userId, type, amount, jobId, status, at: at(-daysAgo * DAY) });
  const review = (jobTitle, authorName, stars, comment, daysAgo) => ({ jobId: null, authorId: null, targetId: 'joana', side: 'AS_PROFESSIONAL', stars, comment, authorName, jobTitle, at: at(-daysAgo * DAY) });

  return {
    categories: CATEGORIES.map(([slug, name]) => ({ slug, name })),
    users: [
      user('joana', 'Joana da Silva', 'Popular', '52998224725', '65991181188', '1991-03-14', rating(4.9, 23), rating(4.7, 8), {
        address: { cep: '78040-000', street: 'Rua Rui Barbosa', number: '210', complement: null, neighborhood: 'Popular', city: 'Cuiabá', state: 'MT' },
        profile: works(['limpeza', 'bar-restaurante', 'eventos'], 5, -15.592, -56.105, WEEKDAYS),
        instagramUser: 'joanadasilva.faxina',
      }),
      user('claudia', 'Cláudia Martins', 'Jardim das Flores', '31860451209', '65992143080', '1984-07-22', none(), rating(4.7, 8)),
      user('marcos', 'Marcos Oliveira', 'Boa Esperança', '62287401931', '65994017724', '1982-09-19', rating(4.8, 31), none(), {
        profile: works(['pintura', 'ajudante-obra'], 15, -15.607, -56.088, EVERY_DAY),
      }),
      user('diego', 'Diego Fernandes', 'Coxipó', '40721583640', '65991274410', '1995-02-08', rating(4.5, 9), none(), {
        profile: works(['pintura', 'montagem-moveis'], 15, -15.625, -56.075, EVERY_DAY),
        memberSince: '2026-11',
      }),
      user('juliano', 'Juliano Alves', 'Centro', '15392044786', '65993550912', '1990-01-03', none(), rating(4.9, 23)),
      user('edson', 'Edson Ribeiro', 'Coxipó', '27411869352', '65998761203', '1975-11-08', rating(4.9, 17), none(), {
        profile: works(['encanador', 'eletricista'], 20, -15.63, -56.06, EVERY_DAY),
      }),
      user('marlene', 'Marlene Souza', 'Vila Operária', '84530217618', '65996104455', '1968-05-30', none(), rating(5, 4)),
      user('rosangela', 'Rosângela Pereira', 'São José', '39066120577', '65997332810', '1979-02-12', none(), rating(4.8, 12)),
      // Contas sem acesso ao app, para ver a tela da situação: devolvida e suspensa.
      user('renato', 'Renato Dias', 'Porto', '12045987300', '65992016634', '1988-08-25', none(), none(), {
        status: 'REJECTED', rejectionReason: 'A foto do documento está cortada.',
      }),
      user('paulo', 'Paulo Rocha', 'Jardim Itália', '71143092800', '65995126600', '1981-06-11', rating(4.1, 12), none(), {
        profile: works(['jardinagem', 'ajudante-obra'], 10, -15.6, -56.05, EVERY_DAY),
        suspension: { reason: 'Faltou sem avisar a um serviço já pago.', endsAt: at(7 * DAY) },
      }),
      user('restaurante', 'Restaurante Sabor da Terra', 'Centro', '71143092863', '6536241180', '1980-04-17', none(), rating(4.6, 61)),
    ],
    jobs: [
      job('muro', 20520, 'joana', 'pintura', 'Pintura do muro da frente', 220, next(SATURDAY, 7), 8,
        { neighborhood: 'Popular', addressText: 'Rua Rui Barbosa, 210', lat: -15.592, lng: -56.105 },
        { description: 'Muro de uns 12 metros, com a tinta já comprada.', tasks: ['Lixar o muro', 'Pintar duas demãos', 'Limpar a calçada no fim'] }),
      // Começa em 30 minutos, para a chegada poder ser registrada na demonstração.
      job('faxina', 20512, 'claudia', 'limpeza', 'Faxina em casa de 3 quartos', 180, at(30 * MINUTE), 6,
        { neighborhood: 'Jardim das Flores', addressText: 'Rua das Acácias, 120. Casa de portão verde.', lat: -15.6, lng: -56.112 },
        { tasks: ['Limpar cozinha', 'Limpar 2 banheiros', 'Varrer e passar pano nos quartos e na sala'], status: 'HIRED', hiredId: 'joana' }),
      job('festa', 20518, 'juliano', 'bar-restaurante', 'Garçom para festa de aniversário', 150, at(10 * HOUR), 5,
        { neighborhood: 'Centro', addressText: 'Rua Barão de Melgaço, 300', lat: -15.598, lng: -56.099 },
        { tasks: ['Servir bebidas e salgados para 40 pessoas', 'Recolher copos e pratos', 'Ajudar a guardar ao final'] }),
      job('almoco', 20521, 'restaurante', 'bar-restaurante', 'Ajudante de cozinha no almoço', 130, next(THURSDAY, 10), 5,
        { neighborhood: 'Centro', addressText: 'Avenida Getúlio Vargas, 540', lat: -15.597, lng: -56.094 },
        { tasks: ['Picar legumes e preparar saladas', 'Lavar louça durante o serviço', 'Limpar a cozinha no fim'] }),
      job('roupa', 20522, 'rosangela', 'limpeza', 'Passar roupa', 90, next(FRIDAY, 13), 3,
        { neighborhood: 'São José', addressText: 'Rua São José, 45', lat: -15.62, lng: -56.091 },
        { tasks: ['Passar cerca de 30 peças', 'Dobrar e guardar no armário'] }),
      job('grama', 20523, 'marlene', 'jardinagem', 'Corte de grama e limpeza do quintal', 120, next(SATURDAY, 7), 4,
        { neighborhood: 'Vila Operária', addressText: 'Rua das Palmeiras, 80', lat: -15.612, lng: -56.12 },
        { tasks: ['Cortar grama de quintal de 10 × 15 m', 'Juntar e ensacar a grama cortada', 'Varrer a calçada'] }),
      job('torneira', 20455, 'joana', 'encanador', 'Conserto de torneira da cozinha', 80, at(-5 * DAY), 2,
        { neighborhood: 'Popular', addressText: 'Rua Rui Barbosa, 210', lat: -15.592, lng: -56.105 },
        {
          tasks: ['Trocar o reparo da torneira'],
          status: 'COMPLETED',
          hiredId: 'edson',
          finishedAt: at(-5 * DAY + HOUR),
          createdAt: at(-7 * DAY),
          checkin: { method: 'GPS', distanceMeters: 25, photoKey: null, photoStatus: null, at: at(-5 * DAY) },
        }),
    ],
    applications,
    payments: [
      payment('faxina', 'faxina', 'faxina-joana', 180, 'HELD'),
      payment('torneira', 'torneira', 'torneira-edson', 80, 'RELEASED'),
    ],
    conversations: applications.map(({ conversationId, jobId, professionalId, createdAt }) => ({ id: conversationId, jobId, professionalId, createdAt })),
    messages,
    reviews: [
      review('Faxina', 'Cláudia M.', 5, 'Muito caprichosa, deixou a casa impecável.', 7),
      review('Ajudante de cozinha', 'Restaurante T.', 5, 'Pontual e rápida. Chamaremos de novo.', 11),
      review('Garçom em festa', 'Juliano A.', 4, 'Bom trabalho, só atrasou uns 15 minutos.', 18),
    ],
    reports: [],
    // O saldo da Joana é o da tela de perfil: R$ 340,00.
    walletEntries: [
      walletEntry('l1', 'joana', 'JOB_PAYMENT', 142.5, null, 18),
      walletEntry('l2', 'joana', 'JOB_PAYMENT', 123.5, null, 11),
      walletEntry('l3', 'joana', 'PIX_WITHDRAWAL', -97, null, 9, 'PAID'),
      walletEntry('l4', 'joana', 'JOB_PAYMENT', 171, null, 7),
      walletEntry('l5', 'edson', 'JOB_PAYMENT', 76, 'torneira', 5),
    ],
    files: {},
  };
}
