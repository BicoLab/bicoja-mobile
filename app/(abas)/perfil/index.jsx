import { useCallback, useRef } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { useApi } from '../../../src/api/ApiContext';
import { useAsync } from '../../../src/api/useAsync';
import { dayBr, money, monthYear, phone } from '../../../src/format';
import { NETWORKS } from '../../../src/profile/networks';
import { ProfileHeader } from '../../../src/profile/ProfileHeader';
import { daysText } from '../../../src/profile/workDays';
import { useSession } from '../../../src/session/SessionContext';
import { useTheme } from '../../../src/theme/ThemeContext';
import { AsyncView } from '../../../src/ui/AsyncView';
import { Button } from '../../../src/ui/Button';
import { DataList } from '../../../src/ui/DataList';
import { Screen } from '../../../src/ui/Screen';
import { Section } from '../../../src/ui/Section';
import { Segmented } from '../../../src/ui/Segmented';
import { Txt } from '../../../src/ui/Txt';

const THEMES = [{ value: 'sistema', label: 'Do celular' }, { value: 'claro', label: 'Claro' }, { value: 'escuro', label: 'Escuro' }];

// Ao voltar para a tela, busca de novo o que pode ter mudado. A primeira busca é do `useAsync`.
function useReloadOnReturn(reload) {
  const opened = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (opened.current) reload();
      opened.current = true;
    }, [reload]),
  );
}

export default function Profile() {
  const api = useApi();
  const { me, logout } = useSession();
  const { preference, setPreference } = useTheme();
  const state = useAsync(async () => {
    const [profile, work, wallet] = await Promise.all([api.publicProfile(me.id), me.canWork ? api.professionalProfile() : null, api.wallet()]);
    return { profile, work, balance: wallet.balance };
  }, [api, me.id, me.canWork]);
  useReloadOnReturn(state.reload);

  const { street, number, neighborhood, city } = me.address;

  return (
    <Screen title="Perfil">
      <AsyncView state={state} label="Carregando seu perfil">
        {({ profile, work, balance }) => (
          <>
            <ProfileHeader profile={profile} text={`${neighborhood}, ${city}. No Bico Já desde ${monthYear(profile.memberSince)}.`} />
            <Button variant="secundario" icon="visibility" onPress={() => router.push('/perfil/previa')}>Ver como os outros me veem</Button>
            <Work work={work} skills={profile.skills} />
            <Section title="Redes sociais" action={{ label: 'Editar redes', onPress: () => router.push('/perfil/redes') }}>
              <Txt size="sm" muted>Mostre seus trabalhos e sua experiência. Quem vê seu perfil pode abrir esses links.</Txt>
              <DataList items={NETWORKS.map(({ name, userKey, show }) => [name, profile[userKey] ? show(profile[userKey]) : 'Não vinculado'])} />
            </Section>
            <Section title="Receber pagamentos">
              <DataList items={[['Saldo', money(balance)]]} />
              <Txt size="sm" muted>O saque por Pix ainda não está disponível nesta versão do app.</Txt>
            </Section>
          </>
        )}
      </AsyncView>
      <Section title="Dados pessoais">
        <DataList
          items={[
            ['E-mail', me.email],
            ['Celular', phone(me.phone)],
            ['CPF', me.cpfMasked],
            ['Nascimento', dayBr(me.birthDate)],
            ['Endereço', `${street}, ${number}, ${neighborhood}`],
          ]}
        />
        <Txt size="sm" muted>Seu endereço completo só aparece para a outra pessoa depois do pagamento.</Txt>
      </Section>
      <Section title="Aparência">
        <Segmented label="Aparência" options={THEMES} value={preference} onChange={setPreference} />
      </Section>
      <Button variant="secundario" icon="logout" onPress={logout}>Sair da conta</Button>
    </Screen>
  );
}

function Work({ work, skills }) {
  const edit = () => router.push('/perfil/trabalho');
  if (!work) {
    return (
      <Section title="Trabalho">
        <Txt muted>Marque o que você sabe fazer para receber pedidos perto da sua casa.</Txt>
        <Button onPress={edit}>Marcar meus serviços</Button>
      </Section>
    );
  }
  return (
    <Section title="Trabalho" action={{ label: 'Editar trabalho', onPress: edit }}>
      <DataList items={[['O que sei fazer', skills.join(', ')], ['Distância', `Até ${work.radiusKm} km`], ['Dias', daysText(work.availableDays)]]} />
    </Section>
  );
}
