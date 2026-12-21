// Tokens traduzidos de app-bicoja/design-system/ds.css (versão 0.1).
// As telas usam só estes nomes; nenhuma cor ou espaço solto no código.

export const marca = {
  50: '#EFF3F9', 100: '#DCE4F1', 200: '#B8C8E2', 300: '#8DA6CE', 400: '#6283B8',
  500: '#3F629E', 600: '#1E3A6E', 700: '#172E59', 800: '#112345', 900: '#0C1932', 950: '#070F1F',
};

export const neutro = {
  0: '#FFFFFF', 25: '#F8FAFC', 50: '#F1F4F8', 100: '#E4E9F0', 200: '#CDD5DF', 300: '#A9B4C2',
  400: '#7D8A9B', 500: '#5F6B7B', 600: '#4A5566', 700: '#364152', 800: '#232D3B', 900: '#141B26',
};

export const light = {
  fundo: neutro[0],
  superficie: neutro[0],
  superficie2: neutro[50],
  superficie3: neutro[100],
  texto: neutro[900],
  textoSec: neutro[600],
  textoDis: neutro[400],
  borda: neutro[200],
  bordaSutil: neutro[100],
  bordaCampo: neutro[400],
  acao: marca[600],
  acaoHover: marca[700],
  acaoTexto: '#FFFFFF',
  acaoFundo: marca[50],
  acaoTx: marca[700],
  ok: '#1E7A3C', okFundo: '#E8F5EC',
  inf: '#1F5FBF', infFundo: '#EAF1FC',
  at: '#8A5300', atFundo: '#FFF6DB',
  er: '#B42318', erFundo: '#FDECEA',
  perigoTexto: '#FFFFFF',
  link: '#1F5FBF',
  foco: '#1F5FBF',
  estrela: '#B9780A',
  scrim: 'rgba(20, 27, 38, 0.48)',
  sombra: neutro[900],
  avatarFundo: marca[100],
  avatarTexto: marca[800],
  // O QR code do Pix fica sempre em fundo claro, nos dois temas.
  qrFundo: '#FFFFFF',
  qrTexto: neutro[900],
  pino: marca[600],
  pinoBorda: '#FFFFFF',
};

export const dark = {
  fundo: '#0E141D',
  superficie: '#151D29',
  superficie2: '#1C2533',
  superficie3: '#263142',
  texto: '#EEF2F7',
  textoSec: '#A8B3C2',
  textoDis: '#6F7B8C',
  borda: '#2C3747',
  bordaSutil: '#1F2835',
  bordaCampo: '#7B8799',
  acao: marca[300],
  acaoHover: marca[200],
  acaoTexto: marca[900],
  acaoFundo: '#16233A',
  acaoTx: marca[200],
  ok: '#5CC780', okFundo: '#183322',
  inf: '#7AAEF5', infFundo: '#18263D',
  at: '#F2C14E', atFundo: '#3A2E10',
  er: '#F28B82', erFundo: '#3D1D1A',
  perigoTexto: neutro[900],
  link: '#7AAEF5',
  foco: '#7AAEF5',
  estrela: '#F2C14E',
  scrim: 'rgba(0, 0, 0, 0.6)',
  sombra: '#000000',
  avatarFundo: marca[900],
  avatarTexto: marca[200],
  qrFundo: '#FFFFFF',
  qrTexto: neutro[900],
  pino: marca[600],
  pinoBorda: '#FFFFFF',
};

// Espaço com base de 4 px (--e1 ... --e16).
export const space = { e1: 4, e2: 8, e3: 12, e4: 16, e5: 20, e6: 24, e8: 32, e10: 40, e12: 48, e16: 64 };

export const radius = { sm: 4, md: 8, lg: 12, xl: 20, pilula: 999 };

// Tamanhos de fonte (--t-xs ... --t-3xl), em px.
export const fontSize = { xs: 13, sm: 14, md: 16, lg: 18, xl: 22, x2: 28, x3: 36 };

// Atkinson Hyperlegible: no Android cada peso é uma família.
export const font = { regular: 'AtkinsonHyperlegible_400Regular', bold: 'AtkinsonHyperlegible_700Bold' };

// Alvo mínimo de toque.
export const touch = 48;

export const themes = { claro: light, escuro: dark };
