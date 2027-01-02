import { money, when, phone, cpfMask, cepMask, time, dateBr, dayBr, monthYear, rating } from './format';

test('money formata em reais', () => {
  expect(money(220)).toBe('R$ 220,00');
  expect(money(1234.5)).toBe('R$ 1.234,50');
  expect(money(0)).toBe('R$ 0,00');
});

test('when mostra dia da semana, data e hora em Cuiabá', () => {
  // O PLAN.md cita "Sáb, 13/12", mas 13/12/2026 é domingo; 12/12/2026 é sábado.
  expect(when('2026-12-12T07:00:00-04:00')).toBe('Sáb, 12/12, 7h');
  expect(when('2026-12-13T07:00:00-04:00')).toBe('Dom, 13/12, 7h');
  expect(when('2026-12-13T14:30:00-04:00')).toBe('Dom, 13/12, 14h30');
  expect(when('2026-12-13T02:00:00Z')).toBe('Sáb, 12/12, 22h');
});

test('time e dateBr', () => {
  expect(time('2026-12-13T07:05:00-04:00')).toBe('7h05');
  expect(dateBr('2026-12-13T07:05:00-04:00')).toBe('13/12/2026');
});

test('phone formata celular e fixo', () => {
  expect(phone('65991181188')).toBe('(65) 99118-1188');
  expect(phone('6533221188')).toBe('(65) 3322-1188');
});

test('cpfMask e cepMask', () => {
  expect(cpfMask('52998224725')).toBe('529.982.247-25');
  expect(cpfMask('5299')).toBe('529.9');
  expect(cepMask('78040000')).toBe('78040-000');
});

test('dayBr e monthYear não dependem do fuso', () => {
  expect(dayBr('1991-03-14')).toBe('14/03/1991');
  expect(monthYear('2026-10')).toBe('outubro de 2026');
  expect(monthYear('2027-01')).toBe('janeiro de 2027');
});

test('rating usa vírgula e uma casa', () => {
  expect(rating(4.9)).toBe('4,9');
  expect(rating(5)).toBe('5,0');
});
