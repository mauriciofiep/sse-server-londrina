import { DefaultFiltersProps } from './default-filters-props';

export interface MeasurementsProps {
  id: number;
  measurement_type: string;
  measurement_unit: string;
  measurement_value: number;
  date_time_registration: string;
  remote_management_module_mac: string;
  public_lighting_point_tag: string;
  public_lighting_point_type: string;
  region_name: string;
  group_name: string;
}

export interface MeasurementsFiltersProps extends DefaultFiltersProps {
  date_start?: string;
  date_end?: string;
  public_lighting_point_type?: string;
  measurement_type?: string;
  comparison_criteria?: string;
  value?: string;
  value_max?: string;
  region?: string;
  group_id?: string;
  timezone?: string;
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
