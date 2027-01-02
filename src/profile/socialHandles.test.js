import { instagramHandle, linkedinHandle } from './socialHandles';

// Os mesmos casos do SocialHandlesTest do backend.
const LINKEDIN_ERROR = 'Use só letras, números e hífen, como em joana-silva.';
const INSTAGRAM_ERROR = 'Use só letras, números, ponto e sublinhado, até 30 caracteres.';

test.each([
  ['https://www.linkedin.com/in/joana-silva/', 'joana-silva'],
  ['https://br.linkedin.com/in/joana-silva?trk=x', 'joana-silva'],
  ['linkedin.com/in/joana-silva/', 'joana-silva'],
  ['linkedin.com/in/joana-silva', 'joana-silva'],
  [' joana-silva ', 'joana-silva'],
])('linkedin_linkOrName_returnsName: %s', (text, expected) => {
  expect(linkedinHandle(text)).toBe(expected);
});

test.each([
  ['https://instagram.com/joanadasilva.faxina?igsh=x', 'joanadasilva.faxina'],
  ['instagram.com/joanadasilva.faxina?igsh=x', 'joanadasilva.faxina'],
  ['https://www.instagram.com/joana_silva/', 'joana_silva'],
  ['@joana', 'joana'],
  ['joana', 'joana'],
  ['a'.repeat(30), 'a'.repeat(30)],
])('instagram_linkOrName_returnsName: %s', (text, expected) => {
  expect(instagramHandle(text)).toBe(expected);
});

test.each(['jo', 'joana silva', 'joana.silva', 'https://www.linkedin.com/company/bicoja', 'https://exemplo.com/in/joana-silva'])(
  'linkedin_invalid_throws400: %s',
  (text) => {
    expect(() => linkedinHandle(text)).toThrow(expect.objectContaining({ status: 400, message: LINKEDIN_ERROR }));
  },
);

test.each(['joana..silva', '.joana', 'joana.', 'joana silva', 'https://exemplo.com/joana', 'abcdefghijklmnopqrstuvwxyz12345'])(
  'instagram_invalid_throws400: %s',
  (text) => {
    expect(() => instagramHandle(text)).toThrow(expect.objectContaining({ status: 400, message: INSTAGRAM_ERROR }));
  },
);

test.each([null, undefined, '', '  '])('blank_removesTheLink: %s', (text) => {
  expect(linkedinHandle(text)).toBeNull();
  expect(instagramHandle(text)).toBeNull();
});
