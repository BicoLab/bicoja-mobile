import { Linking, View } from 'react-native';
import { useApi } from '../api/ApiContext';
import { useAsync } from '../api/useAsync';
import { dayMonth } from '../format';
import { useTheme } from '../theme/ThemeContext';
import { AsyncView } from '../ui/AsyncView';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Section } from '../ui/Section';
import { Txt } from '../ui/Txt';
import { NETWORKS } from './networks';
import { ProfileHeader } from './ProfileHeader';

const RECENT = 10;

// O que qualquer pessoa do app vê: nunca CPF, celular, e-mail ou endereço.
export function PublicProfile({ id }) {
  const api = useApi();
  const state = useAsync(async () => {
    const [profile, { reviews }] = await Promise.all([api.publicProfile(id), api.reviews(id)]);
    return { profile, reviews };
  }, [api, id]);

  return (
    <AsyncView state={state} label="Carregando o perfil">
      {({ profile, reviews }) => {
        const linked = NETWORKS.filter(({ userKey }) => profile[userKey]);
        return (
          <>
            <ProfileHeader profile={profile} text={profile.neighborhood} />
            {profile.skills.length ? (
              <Section title="Serviços que faz"><Txt>{profile.skills.join(', ')}</Txt></Section>
            ) : null}
            {linked.length ? (
              <Section title="Redes sociais">
                {linked.map((network) => <SocialLink key={network.key} network={network} user={profile[network.userKey]} />)}
              </Section>
            ) : null}
            <Section title="Avaliações recentes">
              {reviews.length ? reviews.slice(0, RECENT).map((review) => <Review key={`${review.at} ${review.authorName}`} review={review} />) : <Txt muted>Nenhuma avaliação ainda.</Txt>}
            </Section>
          </>
        );
      }}
    </AsyncView>
  );
}

function SocialLink({ network: { name, show, url }, user }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1 }}>
        <Txt bold>{name}</Txt>
        <Txt size="sm" muted>{show(user)}</Txt>
      </View>
      {/* Sem navegador no aparelho, o toque não faz nada: o endereço continua escrito ao lado. */}
      <Button variant="texto" icon="open-in-new" block={false} onPress={() => Linking.openURL(url(user)).catch(() => {})}>{`Abrir ${name}`}</Button>
    </View>
  );
}

function Review({ review: { stars, comment, authorName, jobTitle, at } }) {
  const { colors, space } = useTheme();
  return (
    <View style={{ gap: space.e1, paddingVertical: space.e3, borderTopWidth: 1, borderTopColor: colors.bordaSutil }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <View accessible accessibilityRole="image" accessibilityLabel={`${stars} de 5 estrelas`} style={{ flexDirection: 'row' }}>
          {Array.from({ length: stars }, (_, index) => <Icon key={index} name="star" size={18} color={colors.estrela} />)}
        </View>
        <Txt size="sm" muted>{dayMonth(at)}</Txt>
      </View>
      {comment ? <Txt>{comment}</Txt> : null}
      <Txt size="sm" muted>{authorName}, {jobTitle}</Txt>
    </View>
  );
}
