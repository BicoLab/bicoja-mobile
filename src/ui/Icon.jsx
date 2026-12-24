import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

// Ícone de ação ou estado. Usa os mesmos nomes do Material Symbols do design system
// (veja "Ícones" no README para a decisão sobre a fonte).
export function Icon({ name, size = 24, color, style }) {
  const { colors } = useTheme();
  return (
    <MaterialIcons
      name={name}
      size={size}
      color={color ?? colors.texto}
      style={style}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
