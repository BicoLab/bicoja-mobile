import { parseDate, serverErrors, validateAddress, validatePersonal, validateWork } from './validate';

const TODAY = '2026-12-09T10:00:00-04:00';
const PERSONAL = {
  name: 'Ana Paula Nunes', cpf: '111.444.777-35', birthDate: '10/05/1995', phone: '(65) 99145-7790',
  email: 'ana@exemplo.com', password: 'senha-da-ana',
};
const ADDRESS = { cep: '78040-000', street: 'Rua A', number: '10', complement: '', neighborhood: 'Popular', city: 'Cuiabá', state: 'MT' };

const personal = (extra) => validatePersonal({ ...PERSONAL, ...extra }, TODAY);
const address = (extra) => validateAddress({ ...ADDRESS, ...extra });

test('valid_returnsNoErrors', () => {
  expect(personal()).toEqual({});
  expect(address()).toEqual({});
});

test('under18_returnsAgeMessage', () => {
  expect(personal({ birthDate: '10/12/2008' })).toEqual({ birthDate: 'É preciso ter 18 anos ou mais para usar o app.' });
  expect(personal({ birthDate: '09/12/2008' })).toEqual({});
});

test('shortPassword_returnsMessage', () => {
  expect(personal({ password: '1234567' })).toEqual({ password: 'A senha precisa ter pelo menos 8 caracteres' });
});

test('invalidCep_returnsMessage', () => {
  expect(address({ cep: '78040-00' })).toEqual({ cep: 'O CEP tem 8 números.' });
});

test.each([
  ['name', 'Ana'], ['cpf', '111.111.111-11'], ['birthDate', '31/02/1990'], ['birthDate', '10/05/2090'],
  ['phone', '(65) 9914-779'], ['email', 'ana@exemplo'],
])('personal_%s_"%s"_isRejected', (field, value) => {
  expect(Object.keys(personal({ [field]: value }))).toEqual([field]);
});

test.each([['street', ' '], ['number', ''], ['neighborhood', ''], ['city', ''], ['state', 'XX']])('address_%s_"%s"_isRejected', (field, value) => {
  expect(Object.keys(address({ [field]: value }))).toEqual([field]);
});

test('parseDate_returnsIsoOrNull', () => {
  expect(parseDate('14/03/1991')).toBe('1991-03-14');
  expect(parseDate('29/02/2023')).toBeNull();
  expect(parseDate('14/03/91')).toBeNull();
});

test('work_needsSkillsAndDays', () => {
  expect(validateWork({ skills: [], availableDays: ['MONDAY'] })).toEqual({ skills: 'Marque pelo menos um serviço.' });
  expect(validateWork({ skills: ['pintura'], availableDays: [] })).toEqual({ availableDays: 'Marque pelo menos um dia.' });
  expect(validateWork({ skills: ['pintura'], availableDays: ['MONDAY'] })).toEqual({});
});

test('serverErrors_goToTheRightField', () => {
  expect(serverErrors({ message: 'E-mail já cadastrado', fields: {} })).toEqual({ email: 'E-mail já cadastrado' });
  expect(serverErrors({ message: 'Dados inválidos', fields: { 'address.cep': 'CEP inválido' } })).toEqual({ cep: 'CEP inválido' });
  expect(serverErrors({ message: 'Sem servidor', fields: {} })).toEqual({});
});
