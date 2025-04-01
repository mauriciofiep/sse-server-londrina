import { DefaultFiltersProps } from './default-filters-props';
import { Luminaire } from './luminaires';
import { Module } from './modules';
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
  confirm_dimming_mismatch?: number;
  dimming_periods: DimmingPeriods[];
  selected_module_ids?: number[];
  remote_management_modules_public_lighting_points: number[];
  status: number;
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

// componente luminaries table (Interfaces temporaria)
export interface IpPOintProps {
  id: string | number;
  ip?: string;
}

export interface Light {
  id: string | number;
  name: string;
}

export interface MultipleLuminariesProps {
  id: string | number;
  description: string;
  lights: Light[];
}

//
export interface LuminaireModel extends Luminaire {
  direction: string | null;
}

export interface RemoteManagementModule extends Module {
  luminaire_model: LuminaireModel;
}

export interface PublicLightingPoint {
  id: number;
  tag: number;
  group_id: number;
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
  city: {
    id: number;
    name: string;
    state_id: number;
    created_at: string | null;
    updated_at: string | null;
  };
  state: string | null;
  selected: boolean;
  observation: string;
  status: number;
  abnormality: boolean;
  remote_management_module: RemoteManagementModule[];
}
