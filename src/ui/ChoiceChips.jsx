import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';
import { Txt } from './Txt';

// Várias opções para marcar e desmarcar (serviços, dias). `options`: [{ value, label }].
export function ChoiceChips({ label, options, selected, onChange }) {
  const { colors, space, radius, touch } = useTheme();
  const toggle = (value) => onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);

  return (
    <View accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.e2 }}>
      {options.map(({ value, label: text }) => {
        const checked = selected.includes(value);
        return (
          <Pressable
            key={value}
            accessibilityRole="checkbox"
            accessibilityLabel={text}
            accessibilityState={{ checked }}
            onPress={() => toggle(value)}
            style={{
              minHeight: touch,
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.e1,
              paddingHorizontal: space.e4,
              borderWidth: 1,
              borderRadius: radius.pilula,
              borderColor: checked ? colors.acao : colors.bordaCampo,
              backgroundColor: checked ? colors.acaoFundo : colors.superficie,
            }}
          >
            {checked ? <Icon name="check" size={18} color={colors.acaoTx} /> : null}
            <Txt bold={checked} style={{ color: checked ? colors.acaoTx : colors.texto }}>{text}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
