import { Redirect } from 'expo-router';
import { useSession } from './SessionContext';

// Envolve as abas: só entra quem pode usar o app. Os outros veem a própria situação e o motivo.
export function AccessGate({ children }) {
  const { me } = useSession();
  if (!me) return <Redirect href="/entrar" />;
  if (!me.canUseApp) return <Redirect href="/situacao" />;
  return children;
}
