import { View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Button } from './Button';
import { Txt } from './Txt';

// Parte de uma tela, com título e, se couber, uma ação ao lado ({ label, onPress }).
export function Section({ title, action, children }) {
  const { space, touch } = useTheme();
  return (
    <View style={{ gap: space.e2 }}>
      <View style={{ minHeight: touch, flexDirection: 'row', alignItems: 'center' }}>
        <Txt accessibilityRole="header" bold size="lg" style={{ flex: 1 }}>{title}</Txt>
        {action ? <Button variant="texto" block={false} onPress={action.onPress}>{action.label}</Button> : null}
      </View>
      {children}
    </View>
  );
}
