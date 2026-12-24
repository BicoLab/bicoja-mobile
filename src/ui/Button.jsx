import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';

// variant: principal, secundario, perigo ou texto. Com `loading` o botão fica desabilitado
// e mostra o indicador, então um toque duplo nunca manda duas requisições.
export function Button({ variant = 'principal', loading = false, disabled = false, onPress, icon, block = true, children }) {
  const { colors, space, radius, fontSize, font, touch } = useTheme();
  const inactive = disabled || loading;

  const palette = {
    principal: { bg: colors.acao, fg: colors.acaoTexto, border: 'transparent' },
    secundario: { bg: colors.superficie, fg: colors.texto, border: colors.bordaCampo },
    perigo: { bg: colors.er, fg: colors.perigoTexto, border: 'transparent' },
    texto: { bg: 'transparent', fg: colors.acaoTx, border: 'transparent' },
  }[variant];
  const look = inactive
    ? { bg: variant === 'texto' ? 'transparent' : colors.superficie3, fg: colors.textoDis, border: 'transparent' }
    : palette;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: touch,
          paddingHorizontal: variant === 'texto' ? space.e3 : space.e5,
          borderRadius: radius.md,
          backgroundColor: pressed && !inactive && variant !== 'texto' ? (variant === 'principal' ? colors.acaoHover : colors.superficie2) : look.bg,
          borderColor: look.border,
          alignSelf: block ? 'stretch' : 'flex-start',
        },
      ]}
    >
      <View style={styles.row}>
        {loading ? <ActivityIndicator size="small" color={look.fg} /> : icon ? <Icon name={icon} size={20} color={look.fg} /> : null}
        <Text style={{ color: look.fg, fontFamily: font.bold, fontSize: fontSize.md }}>{children}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
