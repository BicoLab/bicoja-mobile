import { isValidCpf } from './cpf';

test.each([
  ['529.982.247-25', true],
  ['52998224725', true],
  ['111.111.111-11', false],
  ['529.982.247-24', false],
  ['529.982.247', false],
  ['', false],
  [undefined, false],
])('isValidCpf(%s) → %s', (text, valid) => {
  expect(isValidCpf(text)).toBe(valid);
});
