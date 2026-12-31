import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';
import { Txt } from './Txt';

// Número com botões de diminuir e aumentar. `name` completa o rótulo: "Aumentar a distância".
export function Quantity({ name, value, min, max, unit, onChange }) {
  const { colors, space, radius, touch } = useTheme();
  const step = (icon, label, next) => {
    const disabled = next < min || next > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} ${name}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(next)}
        style={{ width: touch, height: touch, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.bordaCampo, borderRadius: radius.md }}
      >
        <Icon name={icon} color={disabled ? colors.textoDis : colors.texto} />
      </Pressable>
    );
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.e3 }}>
      {step('remove', 'Diminuir', value - 1)}
      <Txt bold size="lg" accessibilityLiveRegion="polite" style={{ minWidth: 28, textAlign: 'center' }}>{value}</Txt>
      {step('add', 'Aumentar', value + 1)}
      <Txt muted style={{ flex: 1 }}>{unit}</Txt>
    </View>
  );
}
