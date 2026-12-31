import { useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { useApi } from '../../api/ApiContext';
import { useAsync } from '../../api/useAsync';
import { useSession } from '../../session/SessionContext';
import { useTheme } from '../../theme/ThemeContext';
import { Button } from '../../ui/Button';
import { ChoiceChips } from '../../ui/ChoiceChips';
import { FieldError } from '../../ui/FieldError';
import { Notice } from '../../ui/Notice';
import { Quantity } from '../../ui/Quantity';
import { Txt } from '../../ui/Txt';
import { homeLocation } from '../homeLocation';
import { validateWork } from '../validate';

const DAYS = [
  ['MONDAY', 'Seg'], ['TUESDAY', 'Ter'], ['WEDNESDAY', 'Qua'], ['THURSDAY', 'Qui'], ['FRIDAY', 'Sex'], ['SATURDAY', 'Sáb'], ['SUNDAY', 'Dom'],
].map(([value, label]) => ({ value, label }));

const DENIED = 'Para mostrar os pedidos perto da sua casa, o app precisa da sua localização. Permita nas configurações do celular ou marque seus serviços depois, no Perfil.';
const NOT_FOUND = 'Não conseguimos achar sua localização. Ligue o GPS e toque em Continuar de novo, ou marque seus serviços depois, no Perfil.';

// Etapa opcional: sem nenhum serviço marcado, só segue adiante.
export function WorkStep({ address, onDone }) {
  const api = useApi();
  const { refreshMe } = useSession();
  const { space } = useTheme();
  const { data: categories, error: loadError, reload } = useAsync(() => api.categories(), [api]);
  const [skills, setSkills] = useState([]);
  const [radiusKm, setRadiusKm] = useState(5);
  const [availableDays, setAvailableDays] = useState([]);
  const [daysError, setDaysError] = useState(null);
  const [problem, setProblem] = useState(null); // { message, denied }
  const [saving, setSaving] = useState(false);

  async function save() {
    const place = await homeLocation(address);
    if (!place) return setProblem({ message: NOT_FOUND });
    if (place.denied) return setProblem({ message: DENIED, denied: true });
    await api.saveProfessionalProfile({ skills, radiusKm, ...place, availableDays, bio: null });
    await refreshMe();
    onDone();
  }

  async function next() {
    if (!skills.length) return onDone();
    const errors = validateWork({ skills, availableDays });
    setDaysError(errors.availableDays);
    if (errors.availableDays) return;
    setProblem(null);
    setSaving(true);
    try {
      await save();
    } catch (error) {
      setProblem({ message: error.message });
    } finally {
      setSaving(false);
    }
  }

  function changeDays(days) {
    setAvailableDays(days);
    setDaysError(null);
  }

  return (
    <>
      <View style={{ gap: space.e2 }}>
        <Txt bold>O que você sabe fazer? <Txt muted>(opcional)</Txt></Txt>
        <Txt size="sm" muted>Você recebe pedidos só dos serviços que marcar. Se quiser só contratar, toque em Continuar e marque depois no Perfil.</Txt>
        {categories ? (
          <ChoiceChips label="Serviços" options={categories.map(({ slug, name }) => ({ value: slug, label: name }))} selected={skills} onChange={setSkills} />
        ) : loadError ? (
          <Notice tone="er" actionLabel="Tentar de novo" onAction={reload}>{loadError.message}</Notice>
        ) : (
          <ActivityIndicator accessibilityLabel="Carregando os serviços" />
        )}
      </View>
      {skills.length ? (
        <>
          <View style={{ gap: space.e2 }}>
            <Txt bold>Até que distância você vai?</Txt>
            <Quantity name="a distância" value={radiusKm} min={1} max={30} unit="km da sua casa" onChange={setRadiusKm} />
          </View>
          <View style={{ gap: space.e2 }}>
            <Txt bold>Em que dias você pode trabalhar?</Txt>
            <ChoiceChips label="Dias" options={DAYS} selected={availableDays} onChange={changeDays} />
            {daysError ? <FieldError>{daysError}</FieldError> : null}
          </View>
        </>
      ) : null}
      {problem ? (
        <Notice tone="er" actionLabel={problem.denied && 'Abrir configurações'} onAction={() => Linking.openSettings()}>{problem.message}</Notice>
      ) : null}
      <Button loading={saving} onPress={next}>Continuar</Button>
      {problem ? <Button variant="texto" disabled={saving} onPress={onDone}>Marcar depois</Button> : null}
    </>
  );
}
