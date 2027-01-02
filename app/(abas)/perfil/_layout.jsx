import { Stack } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeContext';

// Dentro da aba, as telas do perfil se empilham e a navegação de baixo continua à vista.
export default function ProfileLayout() {
  const { colors } = useTheme();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.fundo } }} />;
}
