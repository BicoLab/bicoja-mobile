# Plano de construção do app mobile do Bico Já

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para executar este plano tarefa por tarefa. Os passos usam caixas de seleção (`- [ ]`) para acompanhamento.

**Objetivo:** o app Android do Bico Já, com os dois lados na mesma conta (contratar e trabalhar), rodando no celular do Rafael pelo Expo Go para a demonstração.

**Arquitetura:** app Expo com Expo Router (as rotas são arquivos em `app/`). Toda chamada ao servidor passa por um objeto `api` com as mesmas funções em duas implementações: `httpApi` (o backend de verdade) e `mockApi` (dados em memória que seguem o contrato), escolhida por `EXPO_PUBLIC_API_MODE`. O visual traduz os tokens do `ds.css` para JavaScript em `src/theme/`, e os componentes de `src/ui/` repetem os do design system.

**Stack:** Expo (SDK estável mais recente), JavaScript, Expo Router, `expo-secure-store`, `expo-location`, `expo-camera`, `react-native-maps`, `expo-clipboard`, `react-native-qrcode-svg`, `expo-font` com Atkinson Hyperlegible; testes com `jest-expo` e `@testing-library/react-native`.

**Especificação:** `bicoja-backend/docs/DESIGN.md` (seção 6 e regras da 5.6) e o contrato `bicoja-backend/docs/API.md`. As telas de referência estão em `app-bicoja/design-system/telas/` (repositório `BicoLab/app-bicoja`, privado): `cadastro.html`, `publicar-anuncio.html`, `meu-pedido.html`, `pedidos.html`, `servico-do-dia.html`, `mensagens.html`, `perfil.html`.

## Restrições gerais

- JavaScript (sem TypeScript), componentes de função, estado com `useState`/`useReducer` e os contextos `ApiContext`, `SessionContext` e `ModeContext`.
- Visual: cores, espaços, raios e tamanhos de fonte só por `src/theme/tokens.js`, copiados do `ds.css` (escala `marca` azul-marinho, `neutro`, `ok`, `inf`, `at`, `er`, `estrela`, e os dois temas). Fonte Atkinson Hyperlegible. Ícones Material Symbols Rounded (ver Tarefa 1). Seguir `app-bicoja/prototipo/design-sem-cara-de-ia.md`. O tema segue o do sistema do celular, com a troca manual guardada no aparelho.
- Textos em português (pt-BR); "contratante" e "profissional", nunca "empregador/empregado". As mensagens de erro do servidor (`ApiError.message`) aparecem como chegam.
- Valores `R$ 1.234,56`; datas e horas no fuso `America/Cuiaba` ("Sáb, 13/12, 7h").
- Câmera só pela câmera, nunca pela galeria (documento, selfie e foto de chegada). Fotos em JPEG, reduzidas para no máximo 1600 px no lado maior antes do envio, para ficar abaixo de 5 MB.
- Configuração: `EXPO_PUBLIC_API_MODE` (`mock` ou `http`, padrão `mock`) e `EXPO_PUBLIC_API_URL` (por exemplo `http://192.168.0.10:8080/api`, o IP do computador na mesma rede Wi-Fi). O token fica no `expo-secure-store`.
- Só Android é testado; o iOS não faz parte da demonstração.
- Navegação de baixo: **Pedidos**, **Meus serviços**, **Mensagens** e **Perfil**, como nas telas de exemplo. A chave **Contratar / Trabalhar** (no topo de Pedidos e Meus serviços) troca o que essas duas abas mostram; sem perfil profissional, "Trabalhar" oferece criá-lo.
- Atualização por consulta periódica e "puxar para atualizar"; sem notificações push.
- **Git (fluxo do Rafael para a BicoLab):** cada tarefa tem seu próprio branch, criado a partir de `development` (por exemplo `feat/03-documents`), com o commit da tarefa. O branch entra em `development` (`git merge --no-ff`), os testes rodam em `development` e, com tudo passando, `development` entra em `main`, que é a versão de release. Os pushes vão para a BicoLab. Integração com API externa (pagamento de verdade, Serpro, SMS etc.) só quando o Rafael avisar.
- Depois de cada tarefa com tela: abrir no Android (Expo Go) ou no emulador, exercitar a mudança e tirar uma captura.

## Pontos de atenção na revisão

1. **Servidor fora do ar ou Wi-Fi diferente**: qualquer `ApiError` com `status: 0` mostra "Não foi possível falar com o servidor. Confira se o celular está na mesma rede." com "Tentar de novo", sem travar a tela. Teste na Tarefa 2 (`http_networkFailure_becomesStatus0`) e na Tarefa 7 (`nearby_offline_showsRetry`).
2. **Permissão de localização ou câmera negada**: o app explica por que precisa e oferece "Abrir configurações"; no registro de chegada, sem GPS, segue pelo caminho da foto. Testes nas Tarefas 4 (`documents_cameraDenied_showsExplanation`) e 10 (`checkin_locationDenied_offersPhoto`).
3. **Toque duplo em Candidatar, Escolher, Pagar, Registrar chegada ou Confirmar**: o botão fica desabilitado enquanto a requisição está em andamento, e só uma chamada sai. Testes nas Tarefas 8 (`hire_doubleTap_sendsOneRequest`) e 10.
4. **Sessão vencida (`401`)**: volta para a tela de entrar com "Sua sessão terminou. Entre de novo." Teste na Tarefa 2 (`http_on401_callsOnUnauthorized`).
5. **Pix vencido com a tela aberta**: aos 30 minutos o contador mostra "Este Pix expirou" e o botão "Escolher de novo", sem deixar a pessoa achar que pagou. Teste na Tarefa 8 (`pix_expires_showsChooseAgain`).

---

### Tarefa 1: Projeto, tema e componentes básicos

**Arquivos:**
- Criar: o projeto com `npx create-expo-app@latest` (template com Expo Router), `.env.example`, `README.md`, `jest.config.js` (`preset: 'jest-expo'`)
- Criar: `src/theme/tokens.js`, `src/theme/ThemeContext.jsx`, `src/ui/Icon.jsx`, `src/ui/Button.jsx`, `src/ui/Field.jsx`, `src/ui/Chip.jsx`, `src/ui/StatusTag.jsx`, `src/ui/Card.jsx`, `src/ui/Notice.jsx`, `src/ui/Sheet.jsx`, `src/ui/EmptyState.jsx`, `src/ui/Stepper.jsx`, `src/format.js`, `src/jobStatus.js`
- Teste: `src/format.test.js`, `src/jobStatus.test.js`, `src/ui/Button.test.jsx`

**Interfaces:**
- Produz:
  - `tokens.js`: `light` e `dark` com as chaves de papel do `ds.css` (`fundo`, `superficie`, `texto`, `textoSec`, `borda`, `acao`, `acaoTexto`, `ok`, `okFundo`, `inf`, `infFundo`, `at`, `atFundo`, `er`, `erFundo`, `estrela`, `foco`), mais `space` (`e1`…`e6`), `radius` e `fontSize`.
  - `Icon({ name, size, color, filled })`: carrega a fonte Material Symbols Rounded com `expo-font` e escreve o nome do ícone (ligadura). **Primeiro passo da tarefa:** conferir no Android que a ligadura vira desenho; se não virar, usar `@expo/vector-icons/MaterialIcons` com os mesmos nomes e registrar a decisão no README.
  - `Button({ variant /*principal, secundario, perigo, texto*/, loading, disabled, onPress, children })`: com `loading`, fica desabilitado e mostra o indicador.
  - `StatusTag({ status })` com as etiquetas do `API.md`; `jobStatusLabel(status)`.
  - `format.js`: `money`, `when(iso)` ("Sáb, 13/12, 7h"), `phone(digits)` ("(65) 99118-1188"), `cpfMask(text)`, `cepMask(text)`.

- [ ] **Passo 1: Escrever os testes que falham**
  - `format.test.js`: `money(220)` → `"R$ 220,00"`; `when("2026-12-13T07:00:00-04:00")` → `"Sáb, 13/12, 7h"`; `phone("65991181188")` → `"(65) 99118-1188"`; `cpfMask("52998224725")` → `"529.982.247-25"`.
  - `jobStatus.test.js`: os 7 `JobStatus` com a etiqueta certa ("Em andamento" para `IN_PROGRESS`, `AWAITING_CONFIRMATION` e `DISPUTED`).
  - `Button.test.jsx`: `loading_disablesAndIgnoresPress`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Criar o projeto e implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; abrir no Expo Go uma tela de amostra com os componentes nos dois temas e tirar a captura.
- [ ] **Passo 5:** Commit `chore: create mobile app with theme and base components`.

### Tarefa 2: Camada de API, sessão e modo

**Arquivos:**
- Criar: `src/api/http.js`, `src/api/ApiError.js`, `src/api/httpApi.js`, `src/api/mockApi.js`, `src/api/fixtures.js`, `src/api/ApiContext.jsx`, `src/api/useAsync.js`, `src/api/usePolling.js`, `src/session/SessionContext.jsx`, `src/session/ModeContext.jsx`
- Teste: `src/api/http.test.js`, `src/api/mockApi.test.js`

**Interfaces:**
- Consome: todo o contrato `API.md`, exceto a seção Administração.
- Produz:
  - `createHttp({ baseUrl, getToken, onUnauthorized })` → `{ get, post, put, postMultipart, getBlob }`; não-2xx vira `ApiError { status, message, fields }`; sem resposta vira `status: 0` com "Não foi possível falar com o servidor. Confira se o celular está na mesma rede."
  - O objeto `api` (iguais em `httpApi` e `mockApi`): `register`, `login`, `me`, `status`, `uploadDocument(type, photo)`, `categories`, `professionalProfile`, `saveProfessionalProfile`, `saveSocial`, `publicProfile(id)`, `reviews(id)`, `createJob`, `myJobs`, `nearbyJobs`, `job(id)`, `cancelPreview(id)`, `cancelJob(id)`, `apply(id, message)`, `applications(jobId)`, `myApplications`, `hire(jobId, applicationId)`, `devMarkPaid(paymentId)`, `checkin(jobId, { lat, lng, accuracy, photo })`, `reviewCheckinPhoto(jobId, accept)`, `finish(id)`, `confirm(id)`, `dispute(id, reason, description)`, `respondDispute(id, text)`, `review(id, body)`, `report(id, reason, description)`, `conversations(role)`, `messages(conversationId, after)`, `sendMessage(conversationId, text)`, `wallet`, `withdraw(amount)`.
  - `mockApi` segue as regras do backend no que as telas precisam ver: aprovação automática depois dos dois documentos, bloqueio de contato nas mensagens antes do pagamento (mesmo filtro: telefone `(\d[\s.\-()]*){8,}` ou `whats|zap|wpp|insta|@\w{3,}`), Pix de 30 min, faixas de reembolso. As `fixtures` usam as pessoas e pedidos das telas de exemplo (Joana, Cláudia, Marcos, "Pintura do muro da frente", R$ 220,00).
  - `SessionProvider`: `{ token, me, login, logout, refreshMe, expired }`; `ModeProvider`: `{ mode: 'contratar' | 'trabalhar', setMode }`, guardado no aparelho.
  - `usePolling(fn, intervalMs, enabled)`: chama `fn` a cada intervalo só com a tela em foco.

- [ ] **Passo 1: Escrever os testes que falham**
  - `http.test.js`: `http_sendsBearerToken`; `http_errorBody_becomesApiError`; `http_on401_callsOnUnauthorized` *(Ponto de atenção 4)*; `http_networkFailure_becomesStatus0` *(Ponto de atenção 1)*.
  - `mockApi.test.js`: `uploadBothDocuments_makesCanUseAppTrue`; `sendMessage_phoneBeforePayment_rejectsWith422`; `devMarkPaid_after30Min_rejectsWith409`; `cancelPreview_1hBefore_returns80Percent`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA.
- [ ] **Passo 5:** Commit `feat: api layer, session and mode`.

### Tarefa 3: Entrar e criar conta

**Arquivos:**
- Criar: `app/(auth)/entrar.jsx`, `app/(auth)/cadastro.jsx`, `src/signup/steps/*.jsx`, `src/signup/validate.js`, `src/signup/cpf.js`
- Teste: `src/signup/validate.test.js`, `src/signup/cpf.test.js`, `app/(auth)/cadastro.test.jsx`

**Interfaces:**
- Produz:
  - Entrar: e-mail, senha (com "Mostrar senha"), "Esqueci a senha" (por enquanto mostra "Em breve" — a recuperação ainda não foi decidida), "Criar conta".
  - Cadastro em **cinco etapas**, como em `cadastro.html`: dados pessoais (nome, CPF, nascimento, celular, e-mail, senha), endereço (CEP, rua, número, complemento, bairro, cidade, estado), documentos (Tarefa 4), trabalho opcional (habilidades, distância de 1 a 30 km, dias), e a escolha final "Contratar um serviço" / "Trabalhar", que define o modo inicial.
  - `cpf.js`: `isValidCpf(text)` com a mesma regra do backend (dígitos verificadores, recusa todos iguais). `validate.js`: `validatePersonal(values, today)` → `{ campo: mensagem }`, com idade mínima de **18 anos** ("É preciso ter 18 anos ou mais para usar o app.").
  - As mensagens de `409` ("CPF já cadastrado", "E-mail já cadastrado") aparecem no campo certo.

- [ ] **Passo 1: Escrever os testes que falham**
  - `cpf.test.js`: `"529.982.247-25"` → válido; `"111.111.111-11"` → inválido; `"529.982.247-24"` → inválido.
  - `validate.test.js`: `under18_returnsAgeMessage`; `shortPassword_returnsMessage` ("A senha precisa ter pelo menos 8 caracteres"); `invalidCep_returnsMessage`.
  - `cadastro.test.jsx`: `duplicateCpf_showsErrorOnCpfField`; `stepper_cannotAdvanceWithErrors`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; criar uma conta no Expo Go com a API simulada e tirar a captura.
- [ ] **Passo 5:** Commit `feat: sign in and sign up`.

### Tarefa 4: Documentos, selfie e situação da conta

**Arquivos:**
- Criar: `src/camera/CameraCapture.jsx`, `src/camera/resizePhoto.js`, `src/signup/steps/DocumentsStep.jsx`, `app/situacao.jsx`, `src/session/AccessGate.jsx`
- Teste: `src/session/AccessGate.test.jsx`, `src/signup/steps/DocumentsStep.test.jsx`

**Interfaces:**
- Produz:
  - `CameraCapture({ facing /*back para documento, front para selfie*/, onPhoto })` só com a câmera; sem permissão, explica o motivo e oferece "Abrir configurações".
  - `DocumentsStep`: escolher RG ou CNH, foto do documento, selfie; envia cada uma com `uploadDocument`; com os dois enviados, `refreshMe()` e segue.
  - `AccessGate` envolve as abas: com `me.canUseApp` falso, mostra `situacao`: `PENDING_DOCUMENTS` → "Envie seu documento e sua selfie"; `REJECTED` → "Seu cadastro foi devolvido" com o motivo e "Enviar de novo"; `suspension` → "Sua conta está suspensa até dd/MM/aaaa" (ou "suspensa", sem prazo) com o motivo; `CLOSED` → "Esta conta foi encerrada".

- [ ] **Passo 1: Escrever os testes que falham**
  - `AccessGate.test.jsx`: `pendingReview_showsTabs` (aprovação automática); `rejected_showsReasonAndResend`; `suspended_showsEndDateAndReason`; `closed_showsClosedMessage`.
  - `DocumentsStep.test.jsx`: `bothPhotos_uploadsAndContinues`; `documents_cameraDenied_showsExplanation` *(Ponto de atenção 2)*.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; tirar as duas fotos no celular e tirar a captura.
- [ ] **Passo 5:** Commit `feat: documents, selfie and account status`.

### Tarefa 5: Perfil

**Arquivos:**
- Criar: `app/(abas)/perfil/index.jsx`, `app/(abas)/perfil/trabalho.jsx`, `app/(abas)/perfil/redes.jsx`, `app/(abas)/perfil/previa.jsx`, `app/usuario/[id].jsx`, `src/profile/socialHandles.js`
- Teste: `src/profile/socialHandles.test.js`, `app/(abas)/perfil/trabalho.test.jsx`

**Interfaces:**
- Produz:
  - Perfil (como `perfil.html`): notas como profissional e como contratante, "Receber pedidos", "O que sei fazer", distância, dias, redes sociais, dados pessoais (CPF mascarado), recebimento por Pix e saldo (link para a carteira da Tarefa 12), "Sair da conta". "Ver como os outros me veem" abre `previa`, que usa `publicProfile(me.id)`.
  - Dados pessoais: `cpfMasked`, `birthDate` e `address` de `GET /me` (`API.md`, decidido pelo Rafael em 29/12/2026). Incluir esses campos no `me()` do `mockApi`, sem nunca devolver o CPF completo.
  - `trabalho`: habilidades (de `categories`), distância de 1 a 30 km, dias; sem nenhum dia → "Marque pelo menos um dia."; salvar cria o perfil e libera "Trabalhar".
  - `socialHandles.js`: `linkedinHandle(text)` e `instagramHandle(text)` com as mesmas regras e mensagens do backend (aceitam o link inteiro ou o nome).
  - `usuario/[id]`: perfil público de outra pessoa (nunca CPF, celular, e-mail ou endereço) com as avaliações recentes.

- [ ] **Passo 1: Escrever os testes que falham**
  - `socialHandles.test.js`: os mesmos casos do `SocialHandlesTest` do backend (`linkedin.com/in/joana-silva/` → `joana-silva`; `instagram.com/joanadasilva.faxina?igsh=x` → `joanadasilva.faxina`; `@joana` → `joana`; `joana..silva` → erro; `jo` no LinkedIn → erro).
  - `trabalho.test.jsx`: `noDays_showsError`; `save_enablesTrabalharMode`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; conferir no celular.
- [ ] **Passo 5:** Commit `feat: profile, work settings and social links`.

### Tarefa 6: Publicar pedido

**Arquivos:**
- Criar: `app/publicar/index.jsx`, `src/post/steps/ServiceStep.jsx`, `src/post/steps/WhenWhereStep.jsx`, `src/post/steps/PriceStep.jsx`, `src/post/steps/ReviewStep.jsx`, `src/post/validatePost.js`, `src/map/PinMap.jsx`
- Teste: `src/post/validatePost.test.js`, `app/publicar/publicar.test.jsx`

**Interfaces:**
- Produz:
  - Quatro etapas, como em `publicar-anuncio.html`: **Serviço** (tipo, título, descrição, tarefas de até 80 caracteres), **Quando e onde** (data, horário, duração de 1 a 12 h que vira o `deadlineAt`, endereço e o pino no mapa com `react-native-maps`, alternando satélite e mapa como em `produto/mapa.md`; o bairro vem da geocodificação reversa do `expo-location` e pode ser corrigido), **Valor** (com o aviso "Você só paga quando escolher o profissional..."), **Revisão** (com "Se precisar cancelar": a tabela 100/90/80/50%). "Pedido urgente" não aparece (fora da demonstração).
  - `validatePost(values, now)`: início no futuro, valor maior que zero, pelo menos o título e o tipo.
  - Publicado: o aviso "Anúncio publicado" e "Ver meu anúncio" (Tarefa 8).

- [ ] **Passo 1: Escrever os testes que falham**
  - `validatePost.test.js`: `startInPast_returnsError`; `zeroPrice_returnsError`; `durationSetsDeadline` (início 7h, 4 h → prazo 11h).
  - `publicar.test.jsx`: `publish_goesToMyJob`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; publicar no celular com o GPS real e tirar a captura.
- [ ] **Passo 5:** Commit `feat: post a job`.

### Tarefa 7: Pedidos perto de você e candidatura

**Arquivos:**
- Criar: `app/(abas)/pedidos/index.jsx` (modo Trabalhar: perto de você; modo Contratar: meus pedidos), `src/jobs/NearbyList.jsx`, `src/jobs/MyJobsList.jsx`, `src/jobs/JobSheet.jsx`, `src/jobs/ApplySheet.jsx`
- Teste: `src/jobs/NearbyList.test.jsx`, `src/jobs/ApplySheet.test.jsx`

**Interfaces:**
- Produz:
  - Trabalhar (como `pedidos.html`): lista na ordem que a API devolve, com título, bairro, distância, quando, valor e tipo; filtros por tipo; "Nenhum pedido com esses filtros"; detalhe em folha com as tarefas e o contratante (nota e perfil).
  - Local antes da contratação (decidido pelo Rafael em 29/12/2026): com `locationApproximate: true`, o mapa mostra uma **área** em volta do ponto, não um pino, com o texto "Local aproximado. O endereço aparece depois da contratação.". No `mockApi`, quem não é o contratante nem o profissional contratado depois do pagamento recebe `lat` e `lng` arredondados a 2 casas.
  - Saída da busca (decidido pelo Rafael em 29/12/2026): pedidos cancelados ou com o horário de início passado não aparecem em "perto de você". Incluir essa regra no `nearbyJobs` do `mockApi`.
  - `ApplySheet`: mensagem opcional ao candidatar; o erro "Telefone e redes sociais só aparecem depois do pagamento" aparece no campo; sem perfil profissional, oferece "Completar perfil".
  - Contratar: meus pedidos com `StatusTag` e a contagem de candidatos; "Publicar pedido".

- [ ] **Passo 1: Escrever os testes que falham**
  - `NearbyList.test.jsx`: `shows_neighborhoodDistanceAndPrice`; `nearby_offline_showsRetry` *(Ponto de atenção 1)*; `emptyFilter_showsEmptyState`.
  - `mockApi.test.js`: `nearby_excludesStartedAndCanceledJobs`; `jobDetail_beforeHiring_hasApproximateLocation`.
  - `ApplySheet.test.jsx`: `apply_withPhoneInMessage_showsBlockedError`; `apply_withoutProfile_offersCompleteProfile`; `apply_doubleTap_sendsOneRequest` *(Ponto de atenção 3)*.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; conferir no celular.
- [ ] **Passo 5:** Commit `feat: nearby jobs, my jobs and applying`.

### Tarefa 8: Meu pedido: candidatos e pagamento por Pix

**Arquivos:**
- Criar: `app/pedido/[id]/index.jsx`, `src/myjob/Candidates.jsx`, `src/myjob/CandidateSheet.jsx`, `src/myjob/PixPayment.jsx`, `src/myjob/useCountdown.js`
- Teste: `src/myjob/PixPayment.test.jsx`, `src/myjob/Candidates.test.jsx`

**Interfaces:**
- Produz (como `meu-pedido.html`):
  - Candidatos com nome, nota, número de serviços, distância, serviços que faz, primeira mensagem e "Mensagem" (abre a conversa). Avisos: "Você só paga quando escolher..." e "Os candidatos veem só o bairro...".
  - "Escolher" → `hire` → `PixPayment`: QR code (fundo claro nos dois temas), "Pix copia e cola" com "Copiar" (`expo-clipboard`), contador de 30:00, "Esta tela atualiza sozinha" (`usePolling` de `job(id)` a cada 5 s até `HIRED`). Na API simulada e no perfil `dev`, o botão "Simular pagamento recebido" chama `devMarkPaid`.
  - Pix vencido: "Este Pix expirou" e "Escolher de novo".

- [ ] **Passo 1: Escrever os testes que falham**
  - `PixPayment.test.jsx`: `showsCodeAndCountdown`; `pix_expires_showsChooseAgain` *(Ponto de atenção 5)*; `paid_movesToFollowUp`.
  - `Candidates.test.jsx`: `hire_doubleTap_sendsOneRequest` *(Ponto de atenção 3)*; `hire_whileChargePending_showsServerMessage`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; fazer o fluxo no celular e tirar a captura.
- [ ] **Passo 5:** Commit `feat: candidates and Pix payment`.

### Tarefa 9: Meu pedido: acompanhar, cancelar, confirmar e contestar

**Arquivos:**
- Criar: `src/myjob/FollowUp.jsx`, `src/myjob/CheckinPhotoReview.jsx`, `src/myjob/CancelSheet.jsx`, `src/myjob/DisputeSheet.jsx`
- Teste: `src/myjob/FollowUp.test.jsx`, `src/myjob/CancelSheet.test.jsx`, `src/myjob/DisputeSheet.test.jsx`

**Interfaces:**
- Produz:
  - Acompanhamento: quando, endereço, "Ligar" e "Mensagem" (o telefone aparece depois do pagamento), pagamento "Guardado no app", e a linha do tempo: antes do dia → chegou pelo GPS ("Registrado pelo GPS, a 30 m do local.") → chegou com foto (a foto, a distância e "Sim, ele chegou" / "Não está aqui") → concluído ("Confirmar e liberar o pagamento" / "Algo ficou faltando") → pagamento liberado.
  - `CancelSheet`: mostra `cancelPreview` ("Você recebe de volta R$ X (Y%)") antes de confirmar; o menu "Cancelar anúncio" só aparece enquanto o backend permite.
  - `DisputeSheet`: "O que ficou faltando?" com os três motivos de `DisputeReason`, "Conte o que aconteceu" obrigatório ("Escreva o que aconteceu para a equipe analisar."), e o aviso "O pagamento continua guardado até a equipe analisar."
  - Menu "Mais opções": "Editar anúncio" e "Cancelar anúncio" enquanto `OPEN`, "Cancelar" com a `CancelSheet` depois, e "Denunciar" a partir de `HIRED` (Tarefa 12).
  - Atualização: `usePolling` de `job(id)` a cada 15 s com a tela aberta.

- [ ] **Passo 1: Escrever os testes que falham**
  - `FollowUp.test.jsx`: `photoPending_showsPhotoAndButtons`; `awaitingConfirmation_showsConfirmAndDispute`; `confirm_doubleTap_sendsOneRequest` *(Ponto de atenção 3)*.
  - `CancelSheet.test.jsx`: `showsRefundBeforeConfirming` (1 h antes → 80%).
  - `DisputeSheet.test.jsx`: `emptyDescription_showsError`; `send_showsPaymentStillHeld`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; conferir no celular.
- [ ] **Passo 5:** Commit `feat: follow up, cancel, confirm and dispute`.

### Tarefa 10: Serviço de hoje (profissional)

**Arquivos:**
- Criar: `app/(abas)/servicos/index.jsx` (modo Trabalhar: candidaturas e serviços; modo Contratar: pedidos contratados), `app/servico/[id].jsx`, `src/work/CheckinPanel.jsx`, `src/work/useLocation.js`, `src/work/DisputeResponse.jsx`
- Teste: `src/work/CheckinPanel.test.jsx`

**Interfaces:**
- Produz (como `servico-do-dia.html`):
  - A contratante (nome e nota), o endereço completo, o pagamento guardado, a linha do tempo "Pagamento guardado → Registrar chegada → Marcar como concluído → Pagamento liberado".
  - `CheckinPanel`: situação do GPS (precisão), "Registrar chegada" com `lat`, `lng` e `accuracy`; quando o servidor pede foto ("Tire uma foto do local para registrar a chegada") ou o GPS falha, abre a câmera traseira e reenvia com a foto; mostra as recusas do servidor como chegam ("O registro de chegada abre 1 hora antes do início", "Você está a mais de 300 m do local do serviço").
  - "Marcar como concluído" (`finish`); com contestação aberta, `DisputeResponse` deixa responder uma vez.
  - Menu: "Mensagem para a contratante", "Falar com o suporte", "Denunciar" (Tarefa 12). "Anúncio não confere" não aparece (fora da demonstração).

- [ ] **Passo 1: Escrever os testes que falham** `CheckinPanel.test.jsx`: `serverAsksPhoto_opensCamera_thenSendsWithPhoto`; `checkin_locationDenied_offersPhoto` *(Ponto de atenção 2)*; `tooEarly_showsServerMessage`; `checkin_doubleTap_sendsOneRequest` *(Ponto de atenção 3)*.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; registrar a chegada de verdade no celular, perto e longe de um endereço, e tirar as capturas.
- [ ] **Passo 5:** Commit `feat: today's service with GPS check-in`.

### Tarefa 11: Mensagens

**Arquivos:**
- Criar: `app/(abas)/mensagens/index.jsx`, `app/mensagens/[id].jsx`, `src/messages/ConversationList.jsx`, `src/messages/Chat.jsx`
- Teste: `src/messages/ConversationList.test.jsx`, `src/messages/Chat.test.jsx`

**Interfaces:**
- Produz (como `mensagens.html`):
  - Lista com os filtros **Todas**, **Contratando** (`role=CLIENT`), **Trabalhando** (`role=PROFESSIONAL`); cada item mostra a pessoa, "Seu pedido: …" ou "Você trabalha: …", a última mensagem ("Você: …" quando é minha), a hora e as não lidas; vazio: os textos de `mensagens.html` ("Nenhuma conversa como contratante"...). Consulta a cada 30 s.
  - Conversa: o cabeçalho com o pedido e a situação; antes do pagamento, o aviso "O telefone aparece depois que..."; depois, "Ligar para …"; sugestões rápidas ("Estou a caminho", "Cheguei", "Combinado!"); consulta `messages(after)` a cada **5 s** com a tela em foco; a mensagem recusada pelo servidor fica no campo com o erro, sem sumir.

- [ ] **Passo 1: Escrever os testes que falham**
  - `ConversationList.test.jsx`: `filterContratando_showsOnlyClientRole`; `unreadBadge_shown`.
  - `Chat.test.jsx`: `blockedMessage_keepsTextAndShowsError`; `newMessages_appendedAfterPolling`; `afterPayment_showsCallButton`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; conversar entre dois celulares (ou celular e emulador) e tirar a captura.
- [ ] **Passo 5:** Commit `feat: per-job messages`.

### Tarefa 12: Carteira, avaliação e denúncia

**Arquivos:**
- Criar: `app/carteira.jsx`, `src/wallet/WithdrawSheet.jsx`, `src/review/ReviewSheet.jsx`, `src/report/ReportSheet.jsx`
- Teste: `src/wallet/WithdrawSheet.test.jsx`, `src/review/ReviewSheet.test.jsx`, `src/report/ReportSheet.test.jsx`

**Interfaces:**
- Produz:
  - Carteira: saldo, lançamentos ("Pagamento de serviço", "Parte retida de cancelamento", "Saque por Pix" com a situação) e "Sacar via Pix" (valor maior que zero e até o saldo; mostra as recusas do servidor).
  - `ReviewSheet`: 1 a 5 estrelas, comentário opcional, e para o profissional "O anúncio conferia?" obrigatório; aparece sozinho quando um pedido fica `COMPLETED` e `reviewedByMe` é `false` (campo do `JobDetail`, decidido pelo Rafael em 29/12/2026; incluir no `mockApi`).
  - `ReportSheet`: motivos de `ReportReason` com os textos do `API.md`, relato; nos motivos graves, o aviso "A conta da outra pessoa fica suspensa até a equipe analisar."

- [ ] **Passo 1: Escrever os testes que falham**
  - `WithdrawSheet.test.jsx`: `moreThanBalance_showsServerMessage` ("Saldo insuficiente"); `zero_showsMessage`.
  - `ReviewSheet.test.jsx`: `professional_mustAnswerJobMatched`.
  - `ReportSheet.test.jsx`: `severeReason_showsSuspensionNotice`.
- [ ] **Passo 2:** `npx jest` → FALHA.
- [ ] **Passo 3:** Implementar.
- [ ] **Passo 4:** `npx jest` → PASSA; conferir no celular.
- [ ] **Passo 5:** Commit `feat: wallet, reviews and reports`.

### Tarefa 13: Ligar ao backend de verdade e roteiro da demonstração

Só começa quando a Tarefa 16 do backend estiver pronta (dados iniciais).

**Arquivos:**
- Modificar: `README.md` (rodar com `EXPO_PUBLIC_API_MODE=http`, achar o IP do computador, as contas da demonstração), `src/api/fixtures.js` (só se o contrato tiver mudado)
- Teste: `src/api/contract.test.js`

- [ ] **Passo 1: Escrever o teste que falha** `contract.test.js`: para cada função do objeto `api`, `mockApi` e `httpApi` existem e o `httpApi` chama o método e o caminho de `API.md` (com `fetch` simulado).
- [ ] **Passo 2:** `npx jest` → FALHA (se faltar alguma função).
- [ ] **Passo 3:** Corrigir o que faltar.
- [ ] **Passo 4: Roteiro no celular Android**, com o backend no perfil `dev` no computador e o celular na mesma rede: entrar como `profissional@bicoja.dev`, mandar mensagem num pedido aberto (o telefone é bloqueado); entrar como `contratante@bicoja.dev` (em outro aparelho ou depois de sair), escolher o profissional e simular o Pix; como profissional, registrar a chegada no pedido que começa em 30 min e concluir; como contratante, confirmar; conferir que a carteira mostra 95% do valor; os dois se avaliam. Tirar capturas e relatar o que falhar.
- [ ] **Passo 5:** Commit `feat: connect app to the real backend`.
