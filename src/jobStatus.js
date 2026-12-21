// Etiquetas da situação do pedido, como em API.md.
const LABELS = {
  OPEN: 'Aberto',
  HIRED: 'Contratado',
  IN_PROGRESS: 'Em andamento',
  AWAITING_CONFIRMATION: 'Em andamento',
  DISPUTED: 'Em andamento',
  COMPLETED: 'Concluído',
  CANCELED: 'Cancelado',
};

// Tom do chip de status, como nas telas do design system.
const TONES = {
  OPEN: 'inf',
  HIRED: 'ok',
  IN_PROGRESS: 'marca',
  AWAITING_CONFIRMATION: 'marca',
  DISPUTED: 'marca',
  COMPLETED: 'ok',
  CANCELED: 'neutro',
};

export function jobStatusLabel(status) {
  return LABELS[status] ?? status;
}

export function jobStatusTone(status) {
  return TONES[status] ?? 'neutro';
}
