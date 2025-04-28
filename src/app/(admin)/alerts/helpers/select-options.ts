import { AlertStatusSelectOption } from '~/interfaces/alerts';

export const SelectAlertStatusOption: AlertStatusSelectOption[] = [
  { label: 'Não verificado', value: '1' },
  { label: 'Furto constatado e mitigado', value: '2' },
  { label: 'Furto constatado e não mitigado', value: '3' },
  { label: 'Falso positivo', value: '4' },
];

export const getAlertStatusLabel = (value: number): string => {
  const option = SelectAlertStatusOption.find((option) => option.value === String(value));
  return option?.label ?? '-';
};
