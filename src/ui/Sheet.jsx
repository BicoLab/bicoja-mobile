import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';

// Folha inferior: título, corpo rolável e rodapé com as ações.
export function Sheet({ visible, title, onClose, footer, children }) {
  const { colors, space, radius, fontSize, font, touch } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Fechar" style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.superficie, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.bordaCampo, marginTop: space.e3 }]} />
        <View style={[styles.header, { paddingHorizontal: space.e5, paddingTop: space.e2, paddingBottom: space.e3 }]}>
          <Text accessibilityRole="header" style={{ flex: 1, color: colors.texto, fontFamily: font.bold, fontSize: fontSize.xl }}>
            {title}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={onClose} style={{ width: touch, height: touch, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" color={colors.textoSec} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.e5, paddingBottom: space.e4, gap: space.e4 }}>{children}</ScrollView>
        {footer ? (
          <View style={{ paddingHorizontal: space.e5, paddingTop: space.e3, paddingBottom: space.e4 + insets.bottom, borderTopWidth: 1, borderTopColor: colors.bordaSutil, gap: space.e2 }}>
            {footer}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1 },
  sheet: { maxHeight: '88%' },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'flex-start' },
});
