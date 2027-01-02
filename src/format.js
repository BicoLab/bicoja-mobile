// Formatação para a interface: dinheiro em reais e datas no fuso de Cuiabá.
// Cuiabá não tem horário de verão desde 2019: o fuso é sempre UTC-4.
const CUIABA_OFFSET_MIN = -4 * 60;
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const digits = (text) => String(text ?? '').replace(/\D/g, '');
const pad = (n) => String(n).padStart(2, '0');

export function money(value) {
  const [int, dec] = Math.abs(Number(value) || 0).toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${Number(value) < 0 ? '-' : ''}R$ ${grouped},${dec}`;
}

// Partes da data/hora vistas em Cuiabá.
export function cuiabaParts(iso) {
  const shifted = new Date(new Date(iso).getTime() + CUIABA_OFFSET_MIN * 60000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    weekday: shifted.getUTCDay(),
  };
}

// Idade em anos completos, em Cuiabá. `birthDate` é "aaaa-mm-dd".
export function ageOn(birthDate, now) {
  const [year, month, day] = birthDate.split('-').map(Number);
  const today = cuiabaParts(now);
  const hadBirthday = today.month > month || (today.month === month && today.day >= day);
  return today.year - year - (hadBirthday ? 0 : 1);
}

// ISO-8601 com o fuso de Cuiabá, para mandar ao servidor.
export function cuiabaIso({ year, month, day, hour = 0, minute = 0 }) {
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:00-04:00`;
}

export function time(iso) {
  const { hour, minute } = cuiabaParts(iso);
  return minute ? `${hour}h${pad(minute)}` : `${hour}h`;
}

export function dayMonth(iso) {
  const { day, month } = cuiabaParts(iso);
  return `${pad(day)}/${pad(month)}`;
}

export function dateBr(iso) {
  const { day, month, year } = cuiabaParts(iso);
  return `${pad(day)}/${pad(month)}/${year}`;
}

// "Sáb, 13/12, 7h"
export function when(iso) {
  if (!iso) return '';
  return `${WEEKDAYS[cuiabaParts(iso).weekday]}, ${dayMonth(iso)}, ${time(iso)}`;
}

// "1991-03-14" → "14/03/1991". É uma data sem hora: passar pelo fuso mudaria o dia.
export const dayBr = (date) => date.split('-').reverse().join('/');

// "2026-10" → "outubro de 2026"
export function monthYear(text) {
  const [year, month] = text.split('-');
  return `${MONTHS[month - 1]} de ${year}`;
}

// Nota com uma casa: 4.9 → "4,9"
export const rating = (average) => average.toFixed(1).replace('.', ',');

export function phone(text) {
  const d = digits(text);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

// Máscara do celular enquanto a pessoa digita.
export function phoneMask(text) {
  const d = digits(text).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function cpfMask(text) {
  const d = digits(text).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
}

export function cepMask(text) {
  const d = digits(text).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

// Máscara de data "dd/mm/aaaa" enquanto a pessoa digita.
export function dateMask(text) {
  const d = digits(text).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

export function onlyDigits(text) {
  return digits(text);
}
