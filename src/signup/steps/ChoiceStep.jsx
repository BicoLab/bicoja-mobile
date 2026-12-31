import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Card } from '../../ui/Card';
import { Icon } from '../../ui/Icon';
import { Txt } from '../../ui/Txt';

// Os dois lados da conta. `onChoose` recebe o modo inicial: 'contratar' ou 'trabalhar'.
export function ChoiceStep({ canWork, onChoose }) {
  const { colors, space } = useTheme();
  const side = (mode, icon, title, text) => (
    <Card onPress={() => onChoose(mode)} accessibilityLabel={title} accessibilityHint={text}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.e3 }}>
        <Icon name={icon} size={28} color={colors.acaoTx} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt bold>{title}</Txt>
          <Txt size="sm" muted>{text}</Txt>
        </View>
        <Icon name="chevron-right" color={colors.textoSec} />
      </View>
    </Card>
  );

  return (
    <>
      <Txt muted>Com a mesma conta você contrata e trabalha. Dá para trocar quando quiser.</Txt>
      {side('contratar', 'campaign', 'Contratar um serviço', 'Publique um pedido e escolha quem vai fazer')}
      {side('trabalhar', 'work', 'Trabalhar', canWork ? 'Veja os pedidos perto de você' : 'Marque o que você sabe fazer para receber pedidos')}
    </>
  );
}
