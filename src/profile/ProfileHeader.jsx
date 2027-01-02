import { View } from 'react-native';
import { rating } from '../format';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from '../ui/Icon';
import { Txt } from '../ui/Txt';

const AVATAR = 72;

// "Joana da Silva" → "JS"
function initials(name) {
  const names = name.trim().split(/\s+/);
  return (names.length > 1 ? names[0][0] + names.at(-1)[0] : names[0][0]).toUpperCase();
}

// Iniciais, nome, uma linha de texto e as duas notas: o começo do perfil próprio e do público.
export function ProfileHeader({ profile: { name, asProfessional, asClient }, text }) {
  const { colors, space, radius } = useTheme();
  return (
    <>
      <View style={{ alignItems: 'center', gap: space.e2 }}>
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{ width: AVATAR, height: AVATAR, borderRadius: radius.pilula, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.avatarFundo }}
        >
          <Txt bold size="xl" style={{ color: colors.avatarTexto }}>{initials(name)}</Txt>
        </View>
        <Txt accessibilityRole="header" bold size="x2" style={{ textAlign: 'center' }}>{name}</Txt>
        <Txt size="sm" muted style={{ textAlign: 'center' }}>{text}</Txt>
      </View>
      <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: colors.borda, borderRadius: radius.md }}>
        <Score summary={asProfessional} side="como profissional" />
        <View style={{ width: 1, backgroundColor: colors.borda }} />
        <Score summary={asClient} side="como contratante" />
      </View>
    </>
  );
}

function Score({ summary: { average, count, completedJobs }, side }) {
  const { colors, space } = useTheme();
  const rated = count > 0;
  const jobs = completedJobs === 1 ? '1 serviço' : `${completedJobs} serviços`;
  return (
    <View
      accessible
      accessibilityLabel={rated ? `Nota ${rating(average)} ${side}, ${jobs}` : `Ainda sem nota ${side}`}
      style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: space.e3, paddingHorizontal: space.e2 }}
    >
      {rated ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.e1 }}>
          <Txt bold size="x2">{rating(average)}</Txt>
          <Icon name="star" size={22} color={colors.estrela} />
        </View>
      ) : (
        <Txt bold>Sem nota</Txt>
      )}
      <Txt size="sm" muted>{side}</Txt>
      <Txt size="sm" muted>{jobs}</Txt>
    </View>
  );
}
