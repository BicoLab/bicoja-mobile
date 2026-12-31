import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { FieldError } from './FieldError';
import { Icon } from './Icon';

// Campo de texto com rótulo, ajuda e mensagem de erro (que troca a borda para a cor de erro).
// `action` ({ icon, label, onPress }) põe um botão de ícone no fim do campo.
export function Field({ label, optional, help, error, prefix, suffix, action, multiline, style, ...input }) {
  const { colors, space, radius, fontSize, font, touch } = useTheme();
  const [focused, setFocused] = useState(false);
  const border = error ? colors.er : focused ? colors.foco : colors.bordaCampo;

  return (
    <View style={{ gap: space.e1 }}>
      {label ? (
        <Text style={{ color: colors.texto, fontFamily: font.bold, fontSize: fontSize.md }}>
          {label}
          {optional ? <Text style={{ fontFamily: font.regular, color: colors.textoSec }}> (opcional)</Text> : null}
        </Text>
      ) : null}
      <View
        style={[
          styles.control,
          {
            minHeight: touch,
            paddingHorizontal: space.e3,
            gap: space.e2,
            backgroundColor: colors.superficie,
            borderColor: border,
            borderWidth: focused || error ? 2 : 1,
            borderRadius: radius.md,
          },
        ]}
      >
        {prefix ? <Text style={{ color: colors.textoSec, fontFamily: font.bold }}>{prefix}</Text> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textoDis}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            { color: colors.texto, fontFamily: font.regular, fontSize: fontSize.md, paddingVertical: space.e3 },
            multiline && { minHeight: 96, textAlignVertical: 'top' },
            style,
          ]}
          {...input}
        />
        {suffix ? <Text style={{ color: colors.textoSec, fontFamily: font.bold }}>{suffix}</Text> : null}
        {action ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={action.onPress}
            style={[styles.action, { width: touch, height: touch, marginRight: -space.e3 }]}
          >
            <Icon name={action.icon} color={colors.textoSec} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <FieldError>{error}</FieldError>
      ) : help ? (
        <Text style={{ color: colors.textoSec, fontFamily: font.regular, fontSize: fontSize.sm }}>{help}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  control: { flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minWidth: 0 },
  action: { alignItems: 'center', justifyContent: 'center' },
});
