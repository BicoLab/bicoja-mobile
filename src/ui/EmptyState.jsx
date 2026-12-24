import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';
import { Button } from './Button';

// Lista vazia: diz o que falta e, se couber, oferece a ação.
export function EmptyState({ icon, title, actionLabel, onAction, children }) {
  const { colors, space, fontSize, font } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: space.e2, paddingVertical: space.e8, paddingHorizontal: space.e4 }}>
      {icon ? <Icon name={icon} size={40} color={colors.textoSec} /> : null}
      {title ? <Text style={{ color: colors.texto, fontFamily: font.bold, fontSize: fontSize.lg, textAlign: 'center' }}>{title}</Text> : null}
      {children ? <Text style={{ color: colors.textoSec, fontFamily: font.regular, fontSize: fontSize.md, textAlign: 'center' }}>{children}</Text> : null}
      {actionLabel ? (
        <View style={{ marginTop: space.e2 }}>
          <Button onPress={onAction} block={false}>{actionLabel}</Button>
        </View>
      ) : null}
    </View>
  );
}
