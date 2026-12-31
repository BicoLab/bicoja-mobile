import { cpfMask, dateMask, phoneMask } from '../../format';
import { Field } from '../../ui/Field';
import { PasswordField } from '../../ui/PasswordField';

// `field(nome, máscara)` devolve o valor, o erro e o onChangeText do campo.
export function PersonalStep({ field }) {
  return (
    <>
      <Field label="Nome completo" autoComplete="name" autoCapitalize="words" maxLength={120} {...field('name')} />
      <Field label="CPF" keyboardType="number-pad" placeholder="000.000.000-00" {...field('cpf', cpfMask)} />
      <Field label="Data de nascimento" keyboardType="number-pad" placeholder="dd/mm/aaaa" {...field('birthDate', dateMask)} />
      <Field label="Celular" keyboardType="phone-pad" autoComplete="tel" placeholder="(65) 99999-9999" {...field('phone', phoneMask)} />
      <Field
        label="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        maxLength={160}
        placeholder="seuemail@exemplo.com"
        help="É com ele que você entra no app."
        {...field('email')}
      />
      <PasswordField label="Crie uma senha" autoComplete="new-password" maxLength={72} help="Pelo menos 8 caracteres." {...field('password')} />
    </>
  );
}
