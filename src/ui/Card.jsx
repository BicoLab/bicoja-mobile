import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// Cartão parado tem borda, sem sombra. Com `onPress`, o toque muda o fundo, sem deslocar.
export function Card({ onPress, recessed, style, children, ...rest }) {
  const { colors, space, radius } = useTheme();
  const base = {
    backgroundColor: recessed ? colors.superficie2 : colors.superficie,
    borderColor: recessed ? colors.bordaSutil : colors.borda,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.e4,
  };
  if (!onPress) return <View style={[base, style]} {...rest}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [base, pressed && { backgroundColor: colors.superficie2, borderColor: colors.bordaCampo }, style]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}
