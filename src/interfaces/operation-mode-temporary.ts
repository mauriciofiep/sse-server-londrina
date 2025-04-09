import { DefaultFiltersProps } from './default-filters-props';
import { Luminaire } from './luminaires';
import { DimmingPeriod } from './operation-modes';

interface DimmingPeriods extends DimmingPeriod {
  id?: number;
  operating_mode_id?: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface OperationModeTemporary {
  id: number;
  description: string;
  functioning_mode: string;
  date_turn_on: string;
  date_turn_off: string;
  time_turn_on: string;
  time_turn_off: string;
  status: number;
  dimming_periods: DimmingPeriods[];
  confirm_dimming_mismatch?: number;
  public_lighting_points: PublicLightingPoint[];
  remote_management_modules_public_lighting_points: number[];
}

export interface OperationModeTemporaryForm extends OperationModeTemporary {
  selected_module_ids: number[];
}

export interface TemporaryFiltersProps extends DefaultFiltersProps {
  description?: string;
  status?: string;
  functioning_mode?: string[]; //'L' | 'D' | 'P'
  dimming?: string;
  date_turn_on?: string;
  date_turn_off?: string;
}

export interface OperationModeOption {
  label: string;
  value: 'L' | 'D' | 'P';
}

export type CreateModeTemporaryPayload = Omit<OperationModeTemporary, 'id' | 'status'>;

export type UpdateModeTemporaryPayload = Omit<OperationModeTemporary, 'id'> & {
  remote_management_modules_public_lighting_points: number[];
};

//
export interface LuminaireModel extends Luminaire {
  direction: string | null;
}

export interface RemoteManagementModule {
  remote_management_modules_public_lighting_point_id: number;
  remote_management_module_id: number;
  mac: string;
  status: number;
  luminaireModel: LuminaireModel;
  operating_modes_remote_management_modules_public_lighting_points: OperationModeTemporary[];
}

export interface PublicLightingPoint {
  id: number;
  group_id: number;
  citie_id: number;
  tag: number;
  point_type: string;
  is_risk_area_for_wining_theft: boolean;
  consumer_unit_code: number;
  photo_lighting_point: string | null;
  latitude: string;
  longitude: string;
  region: string;
  postal_code: number;
  public_place: string;
  number: number;
  neighborhood: string;
  observation: string;
  selected: boolean;
  abnormality: boolean;
  status: number;
  remote_management_modules: RemoteManagementModule[];
}
