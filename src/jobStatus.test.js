import { jobStatusLabel } from './jobStatus';

test.each([
  ['OPEN', 'Aberto'],
  ['HIRED', 'Contratado'],
  ['IN_PROGRESS', 'Em andamento'],
  ['AWAITING_CONFIRMATION', 'Em andamento'],
  ['DISPUTED', 'Em andamento'],
  ['COMPLETED', 'Concluído'],
  ['CANCELED', 'Cancelado'],
])('%s → %s', (status, label) => {
  expect(jobStatusLabel(status)).toBe(label);
});
