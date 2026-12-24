import { Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// Etapas do cadastro: `current` começa em 1. As etapas já feitas e a atual ficam preenchidas.
export function Stepper({ steps, current }) {
  const { colors, space, fontSize, font } = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={`Etapa ${current} de ${steps.length}: ${steps[current - 1]}`} style={{ gap: space.e2 }}>
      <View style={{ flexDirection: 'row', gap: space.e2 }}>
        {steps.map((name, index) => (
          <View key={name} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: index < current ? colors.acao : colors.superficie3 }} />
        ))}
      </View>
      <Text style={{ color: colors.textoSec, fontFamily: font.regular, fontSize: fontSize.sm }}>
        Etapa {current} de {steps.length}: <Text style={{ color: colors.texto, fontFamily: font.bold }}>{steps[current - 1]}</Text>
      </Text>
    </View>
  );
}
