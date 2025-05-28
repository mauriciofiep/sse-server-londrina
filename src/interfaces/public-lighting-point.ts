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
  is_risk_area_for_wining_theft: boolean;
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

export interface LightingPointFilters extends DefaultFiltersProps {
  search?: string;
}
