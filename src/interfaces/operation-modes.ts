import { Module, PublicLightingPoint } from './modules';
import { PaginationLinks, PaginationMeta } from './pagination';

export interface ListOperationModesResponseData {
  message?: string;
  data?: OperationMode[];
  meta?: PaginationMeta;
  links?: PaginationLinks;
}

export interface OperationMode {
  id: number;
  description: string;
  functioning_mode: string;
  date_turn_on?: string;
  date_turn_off?: string;
  time_turn_on?: string;
  time_turn_off?: string;
  status: number;
  dimming_periods: ListDimmingPeriod[];
  remote_management_modules: ModulePublicLightingPoint[];
}

export interface ModulePublicLightingPoint {
  remote_management_module: Module;
  public_lighting_point: PublicLightingPoint;
  is_reuse: boolean;
  installation_date?: string;
  need_to_update_data: boolean;
  update_data: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ListDimmingPeriod {
  id: number;
  operating_mode_id: number;
  time: number;
  power: number;
  created_at: string;
  updated_at: string;
}

export interface DimmingPeriod {
  time: number;
  power: number;
}

export interface GetStandardOperationModesParams {
  description?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface GetTemporaryOperationModesParams {
  description?: string;
  functioning_mode?: string;
  dimming?: string;
  date_turn_on?: string;
  date_turn_off?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface CreateOperationModePayload {
  description: string;
  functioning_mode: string;
  date_turn_on?: string;
  date_turn_off?: string;
  time_turn_on?: string;
  time_turn_off?: string;
  confirm_dimming_mismatch: boolean;
  diming_periods: DimmingPeriod[];
  remote_management_modules_public_lighting_points?: ModulePublicLightingPoint[];
}

export interface OperationModeResponse {
  data?: OperationMode;
  message?: string;
}

export interface UpdateOperationModePayload {
  description: string;
  functioning_mode: string;
  date_turn_on?: string;
  date_turn_off?: string;
  time_turn_on?: string;
  time_turn_off?: string;
  confirm_dimming_mismatch: boolean;
  diming_periods: DimmingPeriod[];
  remote_management_modules_public_lighting_points?: ModulePublicLightingPoint[];
  status: number;
}

export interface EditOperationModePageProps {
  params: {
    id: string;
  };
}

export interface EditOperationModeFormProps {
  operation_mode: OperationMode;
  read_only?: boolean;
}
