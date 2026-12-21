import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { dark, light, space, radius, fontSize, font, touch } from './tokens';
import { getItem, setItem } from '../storage';

const KEY = 'bicoja.tema';

function build(scheme, preference, setPreference) {
  return {
    scheme,
    colors: scheme === 'escuro' ? dark : light,
    space,
    radius,
    fontSize,
    font,
    touch,
    preference,
    setPreference,
  };
}

const ThemeContext = createContext(build('claro', 'sistema', () => {}));

// O tema segue o do celular; a troca manual ("claro" ou "escuro") fica guardada no aparelho.
export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [preference, setPref] = useState('sistema');

  useEffect(() => {
    getItem(KEY).then((saved) => {
      if (saved === 'claro' || saved === 'escuro') setPref(saved);
    });
  }, []);

  const value = useMemo(() => {
    const scheme = preference === 'sistema' ? (system === 'dark' ? 'escuro' : 'claro') : preference;
    const setPreference = (next) => {
      setPref(next);
      setItem(KEY, next === 'sistema' ? null : next);
    };
    return build(scheme, preference, setPreference);
  }, [preference, system]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
