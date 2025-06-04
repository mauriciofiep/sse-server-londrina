import { DefaultFiltersProps } from './default-filters-props';

export interface DefaultPublicLightingPoint {
  id: number;
  city?: string;
  state?: string;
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

export interface LightingPoint extends DefaultPublicLightingPoint {
  group_id: number | null;
  abnormality_label: string | null;
  group: unknown | null;
}

export interface LightingPointFilters extends DefaultFiltersProps {
  tag?: string;
  search?: string;
  group_id?: string;
  point_type?: string;
  type_luminaire?: string;
  region?: string;
}
