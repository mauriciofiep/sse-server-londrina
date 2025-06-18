import { z } from 'zod';
import { Group } from './group';
import { DefaultFiltersProps } from './default-filters-props';
import {
  componentModalSchema,
  LightingPointFormDataSchema,
} from '~/validations/public-lighting-point';
import { City, State } from './state-city';

export interface DefaultPublicLightingPoint {
  id: number;
  city?: City;
  state?: State;
  public_place?: string;
  number?: number;
  neighborhood?: string;
  observation?: string;
  tag: number;
  point_type: string;
  is_risk_area_for_wiring_theft: boolean;
  consumer_unit_code?: number;
  photo_lighting_point?: string;
  latitude: string;
  longitude: string;
  region?: string;
  postal_code?: number;
  selected?: boolean;
  abnormality?: boolean;
  status: number;
}

type ComponentType = 'module' | 'gateway' | 'luminaire' | 'components';
type directionProps = 'L' | 'O' | 'N' | 'S' | null;
export interface ComponentsProps {
  id?: number;
  type: ComponentType;
  model: string | null;
  mac: string;
  reuse: boolean;
  monitored: string | null;
  direction: directionProps;
  installation_date: string | null;
  pivot_id?: number;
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
  abnormality_label: string | null;
  group: LightingPointGroup | null;
  is_super: boolean;
  components?: { data: ComponentsProps[] };
  representative_color?: string;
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
export type ComponentModalFormData = z.infer<typeof componentModalSchema>;
export type ComponentModalRemoveFormData = {
  component_type: ComponentType;
  pivot_id: number;
};

export interface CustomError {
  message: string;
  errors: string[];
  statusCode?: number;
}
