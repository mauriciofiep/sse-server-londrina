import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { OccurrenceStatusOption, OccurrenceTypeOption } from '~/interfaces/occurrences';

export const SelectTypeOption: OccurrenceTypeOption[] = [
  { label: 'Luminária Ligada', value: 'L' },
  { label: 'Luminária Desligada', value: 'D' },
  { label: 'Módulo de telegestão sem comunicação', value: 'T' },
  { label: 'Gateway sem comunicação', value: 'G' },
];
export const getOccurrenceLabel = (value: string): string => {
  const option = SelectTypeOption.find((option) => option.value === value);
  return option?.label ?? '-';
};

export const SelectSubTypeOption: DefaultSelectOptions[] = [
  { label: 'Ligada', value: 'L' },
  { label: 'Desligada', value: 'D' },
  { label: 'Parcialmente ligada', value: 'P' },
  { label: 'Possível curto', value: 'C' },
];

export const SelectStatusOption: OccurrenceStatusOption[] = [
  { label: 'Não enviada', value: '0' },
  { label: 'Aberta', value: '1' },
  { label: 'Fechada', value: '2' },
  { label: 'Cancelada', value: '3' },
];

export const getOccurrenceStatusLabel = (value: number): string => {
  const option = SelectStatusOption.find((option) => option.value === String(value));
  return option?.label ?? '-';
};
