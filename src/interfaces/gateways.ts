interface publicLightingPoint {
  id: string | number;
  code: string | number;
  [key: string]: unknown;
}

export interface Gateway {
  id: string | number;
  code: number;
  status: number;
  firmware_version: string;
  public_lighting_point: publicLightingPoint;
  [key: string]: unknown;
}

export interface GatewayFiltersProps {
  search?: string;
  status?: string;
  public_lighting_point?: string | number;
  page: number;
  per_page: number;
}
