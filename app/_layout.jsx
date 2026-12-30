import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ApiProvider } from '../src/api/ApiContext';
import { createApi } from '../src/api/createApi';
import { ModeProvider } from '../src/session/ModeContext';
import { SessionProvider } from '../src/session/SessionContext';
import { getToken, notifyUnauthorized } from '../src/session/token';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';

const api = createApi({ getToken, onUnauthorized: notifyUnauthorized });

function Shell() {
  const { scheme, colors } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'escuro' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.fundo } }} />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ApiProvider api={api}>
          <SessionProvider>
            <ModeProvider>
              <Shell />
            </ModeProvider>
          </SessionProvider>
        </ApiProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
