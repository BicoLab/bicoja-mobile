import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';
import { Button } from './Button';

const ICONS = { ok: 'check-circle', er: 'error', inf: 'info', at: 'warning' };

// Aviso fixo na tela (erro do servidor, orientação). tone: inf, ok, at ou er.
// A mensagem aparece como chegou; `actionLabel` oferece "Tentar de novo" e similares.
export function Notice({ tone = 'inf', actionLabel, onAction, children }) {
  const { colors, space, radius, fontSize, font } = useTheme();
  const fg = colors[tone] ?? colors.inf;
  const bg = colors[`${tone}Fundo`] ?? colors.infFundo;

  return (
    <View
      accessibilityRole={tone === 'er' ? 'alert' : undefined}
      style={[styles.box, { backgroundColor: bg, borderColor: fg, borderRadius: radius.lg, padding: space.e4, gap: space.e3 }]}
    >
      <View style={styles.row}>
        <Icon name={ICONS[tone] ?? 'info'} size={22} color={fg} />
        <Text style={{ flex: 1, color: colors.texto, fontFamily: font.regular, fontSize: fontSize.sm, lineHeight: 20 }}>{children}</Text>
      </View>
      {actionLabel ? (
        <Button variant="secundario" onPress={onAction} block={false}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});
