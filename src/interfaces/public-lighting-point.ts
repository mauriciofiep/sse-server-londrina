import { z } from 'zod';
import { LightingPointFormDataSchema } from '~/validations/public-lighting-point';
import { DefaultFiltersProps } from './default-filters-props';
import { Group } from './group';
import { City, State } from './state-city';

export interface DefaultPublicLightingPoint {
  id: number;
  city?: City;
  state?: State;
  public_place?: string;
  number?: number;
  neighborhood?: string;
  observation?: string;
  tag: string;
  point_type: string;
  is_risk_area_for_wiring_theft: boolean;
  consumer_unit_code?: number | null;
  photo_lighting_point?: string;
  latitude: string;
  longitude: string;
  region?: string;
  postal_code?: number;
  selected?: boolean;
  abnormality?: boolean;
  status: number;
}

export type ComponentPointType = 'module' | 'gateway' | 'luminaire' | 'components';
type directionProps = 'L' | 'O' | 'N' | 'S' | null;
export interface ComponentsProps {
  id?: number;
  type: ComponentPointType;
  model: string | null;
  mac: string;
  reuse: boolean;
  monitored: string | null;
  direction: directionProps;
  installation_date: string | null;
  pivot_id: number;
}

export type LightingPointGroup = Omit<
  Group,
  'sub_groups' | 'operating_mode' | 'telemanagement_parameter' | 'public_lighting_points'
> & {
  operating_mode_id: number | null;
  telemanagement_parameter_id: number | null;
  created_at: string;
  updated_at: string;
};

export interface LightingPoint extends DefaultPublicLightingPoint {
  group_id: number | null;
  parent_id: number | null;
  abnormality_label: string | null;
  group: LightingPointGroup | null;
  is_super: boolean;
  components?: { data: ComponentsProps[] };
  representative_color?: string;
  luminaires_count: number | null;
  off_power_min?: number;
  off_power_max?: number;
  on_power_min?: number;
  on_power_max?: number;
  cloned?: boolean;
}

export interface LightingPointFilters extends DefaultFiltersProps {
  tag?: string;
  address?: string;
  group_id?: string;
  point_type?: string;
  type_luminaire?: string;
  region?: string;
}

export type DirectionMap = { label: 'N' | 'L' | 'S' | 'O'; angle: number };

export type LightingPointFormData = z.infer<typeof LightingPointFormDataSchema>;
// export type ComponentModalFormData = z.infer<typeof componentModalSchema>;
export interface ComponentModalFormData {
  component_type: ComponentPointType;
  is_reuse: boolean;
  installation_date: string | null;
  direction?: directionProps;
  luminaire_model_id?: number | null;
  remote_management_module_id?: number | null;
  gateway_id?: number | null;
  component_id?: number | null;
  pivot_id?: number;
  pivot_luminaire_model_id?: number | null;
}
export type ComponentModalRemoveFormData = {
  component_type: ComponentPointType;
  pivot_id: number;
};

export interface CustomError {
  message: string;
  errors: string[];
  statusCode?: number;
}

// Response interface for show bind component to point
export interface ResponseShowBindToComponent {
  component_type: ComponentPointType;
  luminaire_model_id: number | null;
  id: number;
  mac: string | null;
  pivot_id: number;
  is_reuse: boolean;
  status: number | null;
  installation_date: string | null;
  remote_management_module_id: number | null;
  direction: string | null;
  pivot_luminaire_model_id?: number | null;
}

// Telemetrias de dados recebidos
export interface PointTelemetryReceivedFilters extends DefaultFiltersProps {
  mac?: string;
  start_date?: string;
  end_date?: string;
}
export interface PointTelemetryReceivedData {
  id: string;
  datetime: string;
  mac: string;
  state: 0 | 1;
  firmware_version: string;
  power_outage: boolean;
  dimming: number | null;
  current: number | null;
  voltage: number | null;
  active_power: number | null;
  power_factor: number | null;
  network_frequency: number | null;
  rssi: number | null;
}
