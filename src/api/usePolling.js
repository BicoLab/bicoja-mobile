import { useCallback, useEffect, useRef } from 'react';
import { useFocusEffect } from 'expo-router';

// Chama `fn` a cada `intervalMs` só com a tela em foco. Uma consulta lenta não se acumula com a
// próxima, e uma falha não interrompe as seguintes: quem chama decide se mostra o erro.
export function usePolling(fn, intervalMs, enabled = true) {
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      let busy = false;
      const timer = setInterval(async () => {
        if (busy) return;
        busy = true;
        try {
          await latest.current();
        } catch {
          // Tenta de novo no próximo intervalo.
        } finally {
          busy = false;
        }
      }, intervalMs);
      return () => clearInterval(timer);
    }, [intervalMs, enabled]),
  );
}
