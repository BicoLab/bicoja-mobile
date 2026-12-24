import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/theme/ThemeContext';
import { Button } from '../src/ui/Button';
import { Card } from '../src/ui/Card';
import { Chip } from '../src/ui/Chip';
import { EmptyState } from '../src/ui/EmptyState';
import { Field } from '../src/ui/Field';
import { Notice } from '../src/ui/Notice';
import { Sheet } from '../src/ui/Sheet';
import { StatusTag } from '../src/ui/StatusTag';
import { Stepper } from '../src/ui/Stepper';
import { money, when } from '../src/format';

// Tela de amostra da Tarefa 1: mostra os componentes nos dois temas. As telas de verdade
// entram nas próximas tarefas e substituem esta.
export default function Sample() {
  const { colors, space, fontSize, font, scheme, setPreference } = useTheme();
  const insets = useSafeAreaInsets();
  const [sheet, setSheet] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <ScrollView style={{ backgroundColor: colors.fundo }} contentContainerStyle={{ padding: space.e4, paddingTop: space.e4 + insets.top, gap: space.e4 }}>
      <Text accessibilityRole="header" style={{ color: colors.texto, fontFamily: font.bold, fontSize: fontSize.x2 }}>Bico Já</Text>
      <Stepper steps={['Dados', 'Endereço', 'Documentos', 'Trabalho', 'Escolha']} current={2} />
      <Card>
        <View style={{ gap: space.e2 }}>
          <StatusTag status="OPEN" />
          <Text style={{ color: colors.texto, fontFamily: font.bold, fontSize: fontSize.lg }}>Pintura do muro da frente</Text>
          <Text style={{ color: colors.textoSec, fontFamily: font.regular }}>{when('2026-12-13T07:00:00-04:00')}</Text>
          <Text style={{ color: colors.texto, fontFamily: font.bold, fontSize: fontSize.x2 }}>{money(220)}</Text>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: space.e2, flexWrap: 'wrap' }}>
        <StatusTag status="HIRED" />
        <StatusTag status="IN_PROGRESS" />
        <StatusTag status="COMPLETED" />
        <StatusTag status="CANCELED" />
        <Chip tone="at">Pix aguardando</Chip>
      </View>
      <Field label="E-mail" placeholder="joana@exemplo.com" keyboardType="email-address" autoCapitalize="none" />
      <Field label="CPF" defaultValue="111.111.111-11" error="CPF inválido" />
      <Notice tone="at" actionLabel="Tentar de novo">Não foi possível falar com o servidor. Confira se o celular está na mesma rede.</Notice>
      <Button loading={loading} onPress={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>Candidatar-se</Button>
      <Button variant="secundario" onPress={() => setSheet(true)}>Abrir folha</Button>
      <Button variant="perigo">Cancelar pedido</Button>
      <Button variant="texto">Esqueci a senha</Button>
      <Button variant="secundario" onPress={() => setPreference(scheme === 'escuro' ? 'claro' : 'escuro')}>Trocar tema</Button>
      <EmptyState icon="inbox" title="Nenhum pedido por perto" actionLabel="Publicar anúncio">Quando alguém publicar, aparece aqui.</EmptyState>
      <Sheet visible={sheet} title="Confirmar" onClose={() => setSheet(false)} footer={<Button onPress={() => setSheet(false)}>Confirmar</Button>}>
        <Text style={{ color: colors.texto, fontFamily: font.regular, fontSize: fontSize.md }}>Exemplo de folha inferior.</Text>
      </Sheet>
    </ScrollView>
  );
}
