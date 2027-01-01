import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from './Txt';

// Escolha de uma opção entre poucas, lado a lado. `options`: [{ value, label }].
export function Segmented({ label, options, value, disabled = false, onChange }) {
  const { colors, space, radius, touch } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', gap: space.e1, padding: space.e1, borderRadius: radius.md, backgroundColor: colors.superficie3 }}
    >
      {options.map(({ value: option, label: text }) => {
        const checked = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={text}
            accessibilityState={{ checked, disabled }}
            disabled={disabled}
            onPress={() => onChange(option)}
            style={{
              flex: 1,
              minHeight: touch,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderRadius: radius.sm,
              borderColor: checked ? colors.borda : 'transparent',
              backgroundColor: checked ? colors.superficie : 'transparent',
            }}
          >
            <Txt bold={checked} muted={!checked}>{text}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
