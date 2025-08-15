import { DefaultFiltersProps } from './default-filters-props';

export interface MeasurementsProps {
  id: number;
  grandeur: string;
  date: string;
  value: string;
  module: string;
  point: string;
  region: string;
  group: string;
}

export interface MeasurementsFiltersProps extends DefaultFiltersProps {
  region?: string;
  group?: string;
  pointType?: string;
  grandeur?: string;
  criterion?: string;
  startDate?: string;
  endDate?: string;
  minValue?: string;
  maxValue?: string;
}

export interface QuantitativeReportItem {
  name: string;
  quantity: number;
}

export interface QuantitativeReport {
  title: string;
  items: QuantitativeReportItem[];
  total: number;
}
