import { onlyDigits } from '../format';

function checkDigit(cpf, length) {
  let sum = 0;
  for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i);
  return ((sum * 10) % 11) % 10;
}

// A mesma regra do backend: 11 números, não todos iguais, com os dois dígitos verificadores certos.
export function isValidCpf(text) {
  const cpf = onlyDigits(text);
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  return checkDigit(cpf, 9) === Number(cpf[9]) && checkDigit(cpf, 10) === Number(cpf[10]);
}
