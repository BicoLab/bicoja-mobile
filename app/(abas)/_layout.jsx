import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccessGate } from '../../src/session/AccessGate';
import { useTheme } from '../../src/theme/ThemeContext';
import { Icon } from '../../src/ui/Icon';

const BAR_HEIGHT = 56;

const tab = (title, icon) => ({ title, tabBarIcon: ({ color }) => <Icon name={icon} color={color} /> });

// A navegação de baixo. "Meus serviços" e "Mensagens" entram com as telas delas (Tarefas 10 e 11).
export default function TabsLayout() {
  const { colors, font, fontSize } = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <AccessGate>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.acaoTx,
          tabBarInactiveTintColor: colors.textoSec,
          tabBarLabelStyle: { fontFamily: font.bold, fontSize: fontSize.xs },
          tabBarStyle: { height: BAR_HEIGHT + bottom, backgroundColor: colors.superficie, borderTopColor: colors.borda },
          sceneStyle: { backgroundColor: colors.fundo },
        }}
      >
        <Tabs.Screen name="pedidos/index" options={tab('Pedidos', 'work')} />
        <Tabs.Screen name="perfil" options={tab('Perfil', 'person')} />
      </Tabs>
    </AccessGate>
  );
}
