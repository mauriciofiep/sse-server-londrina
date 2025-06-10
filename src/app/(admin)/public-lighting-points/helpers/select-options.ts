import { DefaultSelectOptions } from '~/interfaces/default-select-options';

export const baseRegionOptions: DefaultSelectOptions[] = [
  { label: 'Região Leste', value: 'L' },
  { label: 'Região Oeste', value: 'O' },
  { label: 'Região Norte', value: 'N' },
  { label: 'Região Sul', value: 'S' },
  { label: 'Região Central', value: 'C' },
  { label: 'Distritos', value: 'D' },
];

export const basePointTypeOptions: DefaultSelectOptions[] = [
  { label: 'Viario', value: 'V' },
  { label: 'Ornamental', value: 'O' },
  { label: 'Comando', value: 'C' },
  { label: 'Generico', value: 'G' },
];
