import { ALERT_TYPE_OPTIONS } from '~/constants/alert';
import { AlertStatusSelectOption } from '~/interfaces/alerts';

export const SelectAlertStatusOption: AlertStatusSelectOption[] = ALERT_TYPE_OPTIONS;

export const getAlertStatusLabel = (value: number): string => {
  const option = SelectAlertStatusOption.find((option) => option.value === String(value));
  return option?.label ?? '-';
};
