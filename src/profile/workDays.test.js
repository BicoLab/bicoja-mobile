import { daysText } from './workDays';

test.each([
  [['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'], 'Segunda a sexta'],
  [['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'], 'Todos os dias'],
  [['SUNDAY', 'MONDAY', 'SATURDAY'], 'Seg, Sáb, Dom'],
])('daysText: %s', (days, expected) => {
  expect(daysText(days)).toBe(expected);
});
