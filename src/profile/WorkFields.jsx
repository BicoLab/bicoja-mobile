import { Linking, View } from 'react-native';
import { useApi } from '../api/ApiContext';
import { useAsync } from '../api/useAsync';
import { useTheme } from '../theme/ThemeContext';
import { AsyncView } from '../ui/AsyncView';
import { ChoiceChips } from '../ui/ChoiceChips';
import { FieldError } from '../ui/FieldError';
import { Notice } from '../ui/Notice';
import { Quantity } from '../ui/Quantity';
import { Txt } from '../ui/Txt';
import { DAYS } from './workDays';

// Os campos do `useWorkForm`. Com `optional` (no cadastro), a distância e os dias só aparecem
// depois de marcar algum serviço.
export function WorkFields({ form, help, optional = false }) {
  const api = useApi();
  const { space } = useTheme();
  const categories = useAsync(() => api.categories(), [api]);
  const { values, errors, problem, change } = form;

  return (
    <>
      <View style={{ gap: space.e2 }}>
        <Txt bold>O que você sabe fazer?{optional ? <Txt muted> (opcional)</Txt> : null}</Txt>
        <Txt size="sm" muted>{help}</Txt>
        <AsyncView state={categories} label="Carregando os serviços">
          {(list) => (
            <ChoiceChips label="Serviços" options={list.map(({ slug, name }) => ({ value: slug, label: name }))} selected={values.skills} onChange={(skills) => change('skills', skills)} />
          )}
        </AsyncView>
        {errors.skills ? <FieldError>{errors.skills}</FieldError> : null}
      </View>
      {!optional || values.skills.length ? (
        <>
          <View style={{ gap: space.e2 }}>
            <Txt bold>Até que distância você vai?</Txt>
            <Quantity name="a distância" value={values.radiusKm} min={1} max={30} unit="km da sua casa" onChange={(radiusKm) => change('radiusKm', radiusKm)} />
          </View>
          <View style={{ gap: space.e2 }}>
            <Txt bold>Em que dias você pode trabalhar?</Txt>
            <ChoiceChips label="Dias" options={DAYS} selected={values.availableDays} onChange={(days) => change('availableDays', days)} />
            {errors.availableDays ? <FieldError>{errors.availableDays}</FieldError> : null}
          </View>
        </>
      ) : null}
      {problem ? (
        <Notice tone="er" actionLabel={problem.denied && 'Abrir configurações'} onAction={() => Linking.openSettings()}>{problem.message}</Notice>
      ) : null}
    </>
  );
}
