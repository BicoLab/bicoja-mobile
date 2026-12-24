# Bico Já: app mobile

App Android do Bico Já (Expo + Expo Router, JavaScript). O plano de construção está em `docs/PLAN.md`.

## Rodar

```bash
npm install
cp .env.example .env     # EXPO_PUBLIC_API_MODE=mock funciona sem servidor
npx expo start           # abra no Expo Go (Android) lendo o QR code
```

Para falar com o backend de verdade, use `EXPO_PUBLIC_API_MODE=http` e `EXPO_PUBLIC_API_URL` com o IP do computador na mesma rede Wi-Fi (por exemplo `http://192.168.0.10:8080/api`).

## Testes

```bash
npx jest
```

## Estrutura

- `app/`: rotas (Expo Router). Por enquanto só a tela de amostra dos componentes.
- `src/theme/`: tokens do `ds.css` (cores dos dois temas, espaço, raio, fonte) e `ThemeContext`. O tema segue o do celular; a troca manual fica guardada no aparelho.
- `src/ui/`: componentes do design system (`Button`, `Field`, `Chip`, `StatusTag`, `Card`, `Notice`, `Sheet`, `EmptyState`, `Stepper`, `Icon`).
- `src/format.js`: dinheiro, data/hora no fuso de Cuiabá, telefone, CPF e CEP.
- `src/jobStatus.js`: etiquetas da situação do pedido.

## Ícones

Decisão tomada: `Icon` usa `@expo/vector-icons/MaterialIcons` (fonte embutida no app) com os mesmos nomes do Material Symbols do design system, em vez de carregar a fonte Material Symbols Rounded pela ligadura. Motivo: a conferência da ligadura exige um Android, que a rotina na nuvem não tem, e o pacote já está no projeto. Falta conferir no celular se os ícones aparecem; se o Rafael preferir a fonte Rounded, só `src/ui/Icon.jsx` muda.
