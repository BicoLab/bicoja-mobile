import { ApiError } from '../api/ApiError';

// Do link inteiro, ou só do nome, fica o nome de usuário. As regras e as mensagens são as do
// backend (SocialHandles.java): vazio devolve `null` e um nome inválido vira um erro 400.
const LINKEDIN = {
  link: /^(?:https?:\/\/)?(?:[a-z]+\.)?linkedin\.com\/in\/([^/?#]*)(?:[/?#].*)?$/i,
  name: /^[A-Za-z0-9-]{3,100}$/,
  message: 'Use só letras, números e hífen, como em joana-silva.',
};
const INSTAGRAM = {
  link: /^(?:https?:\/\/)?(?:[a-z]+\.)?instagram\.com\/([^/?#]*)(?:[/?#].*)?$/i,
  name: /^(?!.*\.\.)(?!\.)(?!.*\.$)[A-Za-z0-9._]{1,30}$/,
  message: 'Use só letras, números, ponto e sublinhado, até 30 caracteres.',
};

function parse(text, { link, name, message }) {
  if (!text) return null;
  const handle = link.exec(text)?.[1] ?? text;
  if (!name.test(handle)) throw new ApiError(400, message);
  return handle;
}

export const linkedinHandle = (text) => parse(text?.trim(), LINKEDIN);
export const instagramHandle = (text) => parse(text?.trim().replace(/^@/, ''), INSTAGRAM);
