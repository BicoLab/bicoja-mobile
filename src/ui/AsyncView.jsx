import { ActivityIndicator } from 'react-native';
import { Notice } from './Notice';

// Mostra o resultado de um `useAsync`: o indicador enquanto espera, a falha com "Tentar de novo" e,
// com os dados, `children(data)`. Se só a atualização falhar, os dados continuam embaixo do aviso.
export function AsyncView({ state: { data, error, reload }, label, children }) {
  return (
    <>
      {error ? <Notice tone="er" actionLabel="Tentar de novo" onAction={reload}>{error.message}</Notice> : null}
      {data ? children(data) : error ? null : <ActivityIndicator accessibilityLabel={label} />}
    </>
  );
}
