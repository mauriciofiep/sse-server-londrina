import {
  OCCURRENCE_STATUS_OPTIONS,
  OCCURRENCE_SUBTYPE_OPTIONS,
  OCCURRENCE_TYPE_OPTIONS,
} from '~/constants/occurrence';
import { DefaultSelectOptions } from '~/interfaces/default-select-options';
import { OccurrenceStatusOption, OccurrenceTypeOption } from '~/interfaces/occurrences';

export const SelectTypeOption: OccurrenceTypeOption[] = OCCURRENCE_TYPE_OPTIONS;
export const getOccurrenceLabel = (value: string): string => {
  const option = SelectTypeOption.find((option) => option.value === value);
  return option?.label ?? '-';
};

export const SelectSubTypeOption: DefaultSelectOptions[] = OCCURRENCE_SUBTYPE_OPTIONS;

export const SelectStatusOption: OccurrenceStatusOption[] = OCCURRENCE_STATUS_OPTIONS;

export const getOccurrenceStatusLabel = (value: number): string => {
  const option = SelectStatusOption.find((option) => option.value === String(value));
  return option?.label ?? '-';
};
