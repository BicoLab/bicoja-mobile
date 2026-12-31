import { ageOn, onlyDigits } from '../format';
import { isValidCpf } from './cpf';

const MINIMUM_AGE = 18;
const STATES = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

export const isValidEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim());

const isBlank = (text) => !text.trim();
const withErrors = (messages) => Object.fromEntries(Object.entries(messages).filter(([, message]) => message));

// "14/03/1991" → "1991-03-14"; `null` quando a data não existe.
export function parseDate(text) {
  const [, day, month, year] = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text) ?? [];
  if (!year) return null;
  const iso = `${year}-${month}-${day}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}

function birthDateError(text, today) {
  const birthDate = parseDate(text);
  if (!birthDate) return 'Escreva a data no formato dd/mm/aaaa.';
  return ageOn(birthDate, today) < MINIMUM_AGE && 'É preciso ter 18 anos ou mais para usar o app.';
}

// Cada função devolve `{ campo: mensagem }`, vazio quando está tudo certo.
export function validatePersonal({ name, cpf, birthDate, phone, email, password }, today) {
  return withErrors({
    name: name.trim().split(/\s+/).length < 2 && 'Escreva nome e sobrenome, como no documento.',
    cpf: !isValidCpf(cpf) && 'CPF inválido. Confira os números.',
    birthDate: birthDateError(birthDate, today),
    phone: onlyDigits(phone).length !== 11 && 'Celular incompleto. Use DDD e 9 dígitos.',
    email: !isValidEmail(email) && 'Escreva um e-mail válido.',
    password: password.length < 8 && 'A senha precisa ter pelo menos 8 caracteres',
  });
}

export function validateAddress({ cep, street, number, neighborhood, city, state }) {
  return withErrors({
    cep: onlyDigits(cep).length !== 8 && 'O CEP tem 8 números.',
    street: isBlank(street) && 'Escreva a rua.',
    number: isBlank(number) && 'Escreva o número.',
    neighborhood: isBlank(neighborhood) && 'Escreva o bairro.',
    city: isBlank(city) && 'Escreva a cidade.',
    state: !STATES.includes(state) && 'Use a sigla do estado, como MT.',
  });
}

// O trabalho é opcional: só quem marca algum serviço precisa dizer os dias.
export function validateWork({ skills, availableDays }) {
  return withErrors({ availableDays: skills.length > 0 && !availableDays.length && 'Marque pelo menos um dia.' });
}

// Recusas do servidor que chegam só com a mensagem, sem dizer o campo.
const FIELD_OF_MESSAGE = {
  'CPF já cadastrado': 'cpf',
  'CPF inválido': 'cpf',
  'E-mail já cadastrado': 'email',
  'É preciso ter 18 anos ou mais para usar o app.': 'birthDate',
};

// Leva o erro do servidor para o campo certo: { cpf: 'CPF já cadastrado' }.
export function serverErrors({ message, fields }) {
  const field = FIELD_OF_MESSAGE[message];
  if (field) return { [field]: message };
  return Object.fromEntries(Object.entries(fields).map(([name, text]) => [name.replace(/^address\./, ''), text]));
}
