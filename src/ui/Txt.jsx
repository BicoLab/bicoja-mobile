import { Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// Texto com a fonte e as cores do design system. `size` é uma chave de `fontSize`.
export function Txt({ size = 'md', bold, muted, style, children, ...rest }) {
  const { colors, fontSize, font } = useTheme();
  return (
    <Text
      style={[{ color: muted ? colors.textoSec : colors.texto, fontFamily: bold ? font.bold : font.regular, fontSize: fontSize[size] }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}
