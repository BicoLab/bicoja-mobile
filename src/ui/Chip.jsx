import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

// Chip é só para status. tone: neutro, ok, inf, at, er ou marca.
export function Chip({ tone = 'neutro', children }) {
  const { colors, space, radius, fontSize, font } = useTheme();
  const palette = {
    neutro: { bg: colors.superficie3, fg: colors.textoSec },
    ok: { bg: colors.okFundo, fg: colors.ok },
    inf: { bg: colors.infFundo, fg: colors.inf },
    at: { bg: colors.atFundo, fg: colors.at },
    er: { bg: colors.erFundo, fg: colors.er },
    marca: { bg: colors.acaoFundo, fg: colors.acaoTx },
  }[tone] ?? { bg: colors.superficie3, fg: colors.textoSec };

  return (
    <View style={[styles.chip, { backgroundColor: palette.bg, borderRadius: radius.sm, paddingHorizontal: space.e2, paddingVertical: 2 }]}>
      <View style={[styles.dot, { backgroundColor: palette.fg }]} />
      <Text style={{ color: palette.fg, fontFamily: font.bold, fontSize: fontSize.sm }}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
