import { View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';
import { Txt } from './Txt';

// Mensagem de erro embaixo de um campo ou de um grupo de opções.
export function FieldError({ children }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
      <Icon name="error" size={18} color={colors.er} />
      <Txt size="sm" style={{ color: colors.er, flex: 1 }}>{children}</Txt>
    </View>
  );
}
