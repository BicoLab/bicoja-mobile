# Bico Já: app mobile

App Android do Bico Já (Expo + Expo Router, JavaScript). O plano de construção está em `docs/PLAN.md`.

## Rodar

```bash
npm install
cp .env.example .env     # EXPO_PUBLIC_API_MODE=mock funciona sem servidor
npx expo start           # abra no Expo Go (Android) lendo o QR code
```

Para falar com o backend de verdade, use `EXPO_PUBLIC_API_MODE=http` e `EXPO_PUBLIC_API_URL` com o IP do computador na mesma rede Wi-Fi (por exemplo `http://192.168.0.10:8080/api`).

### Contas da API simulada

Todas com a senha `senha-demo-123`. Os dados ficam só na memória: fechar o app volta tudo ao começo.

| E-mail | Quem é |
| --- | --- |
| `joana@bicoja.dev` | Contrata e trabalha. Tem um pedido com dois candidatos e uma faxina que começa 30 minutos depois de abrir o app. |
| `claudia@bicoja.dev` | Contratou a Joana para a faxina. Ainda não tem perfil profissional. |
| `marcos@bicoja.dev` | Pintor, candidato ao pedido da Joana. |
| `renato@bicoja.dev` | Cadastro devolvido pela equipe: precisa enviar as fotos de novo. |
| `paulo@bicoja.dev` | Conta suspensa por 7 dias. |

Para ver os dois lados no mesmo celular, saia de uma conta e entre na outra.

## Testes

```bash
npx jest
```

## Estrutura

- `app/`: rotas (Expo Router). `index` é a porta de entrada (sem sessão, vai para `entrar`; com ela, abre as abas); `(abas)/` tem a navegação de baixo, por enquanto com Pedidos (provisória) e Perfil; `usuario/[id]` é o perfil público de outra pessoa; `(auth)/entrar` e `(auth)/cadastro` são entrar e criar conta. Os testes das telas ficam em `src/`, porque o Expo Router trata todo arquivo de `app/` como rota.
- `app/situacao.jsx`: o que vê quem não pode usar o app (falta documento, cadastro devolvido, conta suspensa ou encerrada). `src/session/AccessGate.jsx` envolve as abas e manda para lá.
- `src/camera/`: `CameraCapture` (foto só pela câmera, em tela cheia, com a explicação quando falta permissão) e `resizePhoto` (JPEG de até 1600 px). Nos testes, `__mocks__/` troca a câmera e a redução por versões falsas.
- `src/profile/`: o perfil próprio e o público, o formulário do trabalho (`useWorkForm` e `WorkFields`, também usados no cadastro) e os nomes do LinkedIn e do Instagram (`socialHandles`, com as regras do backend). Editar o trabalho mantém o local já salvo; sem perfil profissional, o local sai do endereço do cadastro.
- `src/signup/`: as etapas do cadastro, a validação dos campos, o CPF e a localização da casa (`expo-location`). A conta é criada no fim da etapa Endereço.
- `src/api/`: o objeto `api`, igual em `httpApi` (backend) e `mockApi` (dados em memória, `fixtures.js`); `createApi` escolhe pelo ambiente. Toda falha vira `ApiError`, com `status: 0` quando o servidor não responde em 15 segundos (60 no envio de fotos). `useAsync` carrega uma tela e `usePolling` consulta de tempos em tempos.
- `src/session/`: `SessionContext` (quem entrou, com o token guardado no aparelho) e `ModeContext` (Contratar / Trabalhar).
- `src/theme/`: tokens do `ds.css` (cores dos dois temas, espaço, raio, fonte) e `ThemeContext`. O tema segue o do celular; a troca manual fica guardada no aparelho.
- `src/ui/`: componentes do design system (`Button`, `Field`, `Chip`, `StatusTag`, `Card`, `Notice`, `Sheet`, `EmptyState`, `Stepper`, `Icon`, `Screen`, `Txt`, `PasswordField`, `FieldError`, `ChoiceChips`, `Segmented`, `Quantity`, `Section`, `DataList`, `AsyncView`).
- `src/format.js`: dinheiro, data/hora no fuso de Cuiabá, telefone, CPF e CEP.
- `src/jobStatus.js`: etiquetas da situação do pedido.

## Ícones

Decisão tomada: `Icon` usa `@expo/vector-icons/MaterialIcons` (fonte embutida no app) com os mesmos nomes do Material Symbols do design system, em vez de carregar a fonte Material Symbols Rounded pela ligadura. Motivo: a conferência da ligadura exige um Android, que a rotina na nuvem não tem, e o pacote já está no projeto. Falta conferir no celular se os ícones aparecem; se o Rafael preferir a fonte Rounded, só `src/ui/Icon.jsx` muda.

## Envio de fotos

O `fetch` do Expo não aceita o `{ uri }` do React Native no `FormData`. Por isso `src/api/http.js` manda a foto como `File`, do `expo-file-system`. As telas passam só `{ uri }`.
