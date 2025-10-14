import { createOptionsFromEnumLabels } from '~/misc/create-options-from-enum-labels';

export enum MeasurementType {
  voltage = 'voltage',
  current = 'current',
}

export const MEASUREMENT_TYPE_LABELS = {
  [MeasurementType.voltage]: 'Tensão',
  [MeasurementType.current]: 'Corrente',
} as const;

export const MEASUREMENT_TYPE_OPTIONS = createOptionsFromEnumLabels(MEASUREMENT_TYPE_LABELS);

export enum ComparisonCriterion {
  equal = 'equal',
  greaterEqual = 'greater_equal',
  lessEqual = 'less_equal',
  between = 'between',
}

export const COMPARISON_CRITERION_LABELS = {
  [ComparisonCriterion.equal]: 'Igual a',
  [ComparisonCriterion.greaterEqual]: 'Maior ou igual a',
  [ComparisonCriterion.lessEqual]: 'Menor ou igual a',
  [ComparisonCriterion.between]: 'Entre',
} as const;

export const COMPARISON_CRITERION_OPTIONS = createOptionsFromEnumLabels(
  COMPARISON_CRITERION_LABELS,
);
