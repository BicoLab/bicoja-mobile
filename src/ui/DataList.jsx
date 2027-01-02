import { View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from './Txt';

// Lista de dados, com o nome de um lado e o valor do outro. `items`: [[nome, valor]].
export function DataList({ items }) {
  const { colors, space } = useTheme();
  return (
    <View>
      {items.map(([name, value], index) => (
        <View
          key={name}
          style={{ flexDirection: 'row', gap: space.e3, paddingVertical: space.e3, borderTopWidth: index ? 1 : 0, borderTopColor: colors.bordaSutil }}
        >
          <Txt muted style={{ width: '38%' }}>{name}</Txt>
          <Txt bold style={{ flex: 1 }}>{value}</Txt>
        </View>
      ))}
    </View>
  );
}
