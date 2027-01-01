import { useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';
import { Txt } from './Txt';

// Tela com topo (voltar e título), conteúdo rolável que o teclado não cobre e rodapé fixo.
// Com `fixed`, o conteúdo ocupa a tela e não rola (câmera, mapa).
// Quando `scrollKey` muda (outra etapa, por exemplo), o conteúdo volta para o começo.
export function Screen({ title, onBack, footer, scrollKey, fixed = false, children }) {
  const { colors, space, touch } = useTheme();
  const insets = useSafeAreaInsets();
  const scroll = useRef(null);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.fundo, paddingTop: insets.top }}>
      {title ? (
        <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingLeft: onBack ? space.e1 : space.e4, paddingRight: space.e4, borderBottomWidth: 1, borderBottomColor: colors.bordaSutil }}>
          {onBack ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack} style={{ width: touch, height: touch, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="arrow-back" />
            </Pressable>
          ) : null}
          <Txt accessibilityRole="header" bold size="lg" style={{ flex: 1 }}>{title}</Txt>
        </View>
      ) : null}
      {fixed ? (
        <View style={{ flex: 1, padding: space.e4 }}>{children}</View>
      ) : (
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: space.e4, paddingBottom: space.e8 + (footer ? 0 : insets.bottom), gap: space.e5 }}
        >
          {children}
        </ScrollView>
      )}
      {footer ? (
        <View style={{ paddingHorizontal: space.e4, paddingTop: space.e3, paddingBottom: space.e3 + insets.bottom, borderTopWidth: 1, borderTopColor: colors.bordaSutil, gap: space.e2 }}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}
