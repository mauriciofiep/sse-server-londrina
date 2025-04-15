import { PublicLightingPoint } from './modules';

export interface Gateway {
  id: string | number;
  mac: string;
  status: number;
  firmware_version: string;
  public_lighting_points: PublicLightingPoint[];
  [key: string]: unknown;
}

export interface GatewayFiltersProps {
  mac?: string;
  tag?: string;
  address?: string;
  status?: string;
  linked?: string;
  page: number;
  per_page: number;
}
