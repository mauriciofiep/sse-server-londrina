import { PaginationLinks, PaginationMeta } from './pagination';

export interface ListModulesResponseData {
  message?: string;
  data?: Module[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface Module {
  id: number;
  mac: string;
  status: number;
  network_name?: string;
  pain_id?: string;
  device_global_ipv6?: string;
  border_houter_ipv6?: string;
  primary_parent_ipv6?: string;
  public_lighting_points: PublicLightingPoint[];
}

export interface PublicLightingPoint {
  id: number;
  city: string;
  state: string;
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
  pivot: ModulePublicLightingPoint;
}

export interface ModulePublicLightingPoint {
  remote_management_module_id: number;
  public_lighting_point_id: number;
  is_reuse: boolean;
  installation_date?: string;
  need_to_update_data: boolean;
  update_data: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface GetModulesParams {
  mac?: string;
  tag?: string;
  address?: string;
  linked?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface CreateModulePayload {
  mac: string;
}

export interface ModuleResponse {
  data?: Module;
  message?: string;
}

export interface UpdateModulePayload {
  mac: string;
  status: number;
}

export interface EditModulePageProps {
  params: {
    id: string;
  };
}

export interface EditModuleFormProps {
  module: Module;
  read_only?: boolean;
}
