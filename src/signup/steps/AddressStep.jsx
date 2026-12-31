import { cepMask } from '../../format';
import { Field } from '../../ui/Field';

const upperCase = (text) => text.toUpperCase();

export function AddressStep({ field }) {
  return (
    <>
      <Field label="CEP" keyboardType="number-pad" autoComplete="postal-code" placeholder="00000-000" {...field('cep', cepMask)} />
      <Field label="Rua" autoCapitalize="words" maxLength={160} {...field('street')} />
      <Field label="Número" maxLength={20} {...field('number')} />
      <Field label="Complemento" optional maxLength={80} placeholder="Ex.: casa 2" {...field('complement')} />
      <Field label="Bairro" autoCapitalize="words" maxLength={80} {...field('neighborhood')} />
      <Field label="Cidade" autoCapitalize="words" maxLength={80} {...field('city')} />
      <Field label="Estado" autoCapitalize="characters" maxLength={2} {...field('state', upperCase)} />
    </>
  );
}
