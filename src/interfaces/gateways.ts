import { DefaultFiltersProps } from './default-filters-props';
import { ModulePublicLightingPoint } from './modules';

export interface Gateway {
  id: number;
  mac: string;
  status: number;
  firmware_version: string;
  device_global_ipv6: string;
  public_lighting_points: ModulePublicLightingPoint;
}

export interface GatewayFiltersProps extends DefaultFiltersProps {
  search?: string;
  mac?: string;
  status?: string;
  linked_point?: string;
}

export interface UpdateGatewayPayload {
  mac: string;
  status: number;
}
export interface CreateGatewayPayload {
  mac: string;
}
