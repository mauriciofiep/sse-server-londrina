import { QuantitativeReportEndpoint } from '~/app/actions/quantitative-report';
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

export interface ReportConfig {
  id: QuantitativeReportEndpoint;
  title: string;
}
export interface PointIPItem {
  point_type: string;
  quantity: number;
}

export interface LuminaireItem {
  model: string;
  quantity: number;
}

export interface TheftAlertItem {
  status_label: string;
  quantity: number;
  percentage: number;
}

// API Response Interfaces - Main response types
export interface PointsIPResponse {
  items: PointIPItem[];
  total: number;
}

export interface LuminairesResponse {
  items: LuminaireItem[];
  total: number;
}

export interface GatewayResponse {
  gateways: number;
}

export interface ModulesResponse {
  remote_management_modules: number;
}

export interface QuantitativeReportTotal {
  status_label: string;
  quantity: number;
  percentage: number;
}

export interface TheftAlertsResponse {
  items: TheftAlertItem[];
  total: QuantitativeReportTotal;
}

// Union type for all quantitative report response types
export type QuantitativeReportResponseData =
  | PointsIPResponse
  | LuminairesResponse
  | GatewayResponse
  | ModulesResponse
  | TheftAlertsResponse;

// Frontend Interfaces
export interface QuantitativeReportItem {
  name: string;
  quantity: number;
  percentage?: number;
}

export interface QuantitativeReport {
  type: QuantitativeReportEndpoint;
  title: string;
  items: QuantitativeReportItem[];
  total: number | QuantitativeReportTotal;
}
