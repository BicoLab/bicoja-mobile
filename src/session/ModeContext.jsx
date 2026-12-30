import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getItem, setItem } from '../storage';

const KEY = 'bicoja.modo';
const MODES = ['contratar', 'trabalhar'];

const ModeContext = createContext(null);

// A chave Contratar / Trabalhar. A escolha fica guardada no aparelho.
export function ModeProvider({ children }) {
  const [mode, setCurrent] = useState('contratar');

  useEffect(() => {
    getItem(KEY).then((saved) => {
      if (MODES.includes(saved)) setCurrent(saved);
    });
  }, []);

  const setMode = useCallback((next) => {
    setCurrent(next);
    setItem(KEY, next);
  }, []);

  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);
  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode() {
  const value = useContext(ModeContext);
  if (!value) throw new Error('useMode precisa estar dentro de um ModeProvider');
  return value;
}
