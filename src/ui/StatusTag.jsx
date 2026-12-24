import { jobStatusLabel, jobStatusTone } from '../jobStatus';
import { Chip } from './Chip';

// Etiqueta da situação do pedido, com os textos do API.md.
export function StatusTag({ status }) {
  return <Chip tone={jobStatusTone(status)}>{jobStatusLabel(status)}</Chip>;
}
