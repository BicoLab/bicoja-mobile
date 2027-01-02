export const DAYS = [
  ['MONDAY', 'Seg'], ['TUESDAY', 'Ter'], ['WEDNESDAY', 'Qua'], ['THURSDAY', 'Qui'], ['FRIDAY', 'Sex'], ['SATURDAY', 'Sáb'], ['SUNDAY', 'Dom'],
].map(([value, label]) => ({ value, label }));

// ["MONDAY", "SATURDAY"] → "Seg, Sáb", sempre na ordem da semana.
export function daysText(days) {
  const names = DAYS.filter(({ value }) => days.includes(value)).map(({ label }) => label).join(', ');
  if (names === 'Seg, Ter, Qua, Qui, Sex') return 'Segunda a sexta';
  return names === 'Seg, Ter, Qua, Qui, Sex, Sáb, Dom' ? 'Todos os dias' : names;
}
