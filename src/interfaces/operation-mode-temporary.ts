import { DefaultFiltersProps } from './default-filters-props';
import { Luminaire } from './luminaires';
import { DimmingPeriod } from './operation-modes';
import { DefaultPublicLightingPoint } from './public-lighting-point';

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
  date_start?: string;
  date_end?: string;
  time_start?: string;
  time_end?: string;
  status: number;
  dimming_periods: DimmingPeriods[];
  confirm_dimming_mismatch?: number;
  public_lighting_points: TemporaryPublicLightingPoint[];
  remote_management_modules_public_lighting_points?: number[];
}

export interface OperationModeTemporaryForm extends OperationModeTemporary {
  selected_module_ids: number[];
}

export interface TemporaryFiltersProps extends DefaultFiltersProps {
  description?: string;
  status?: string;
  functioning_mode?: string[]; //'L' | 'D' | 'P'
  dimming?: string;
  date_start?: string;
  date_end?: string;
}

export interface OperationModeOption {
  label: string;
  value: 'L' | 'D' | 'P';
}

export type CreateModeTemporaryPayload = Omit<OperationModeTemporary, 'id' | 'status'>;

export type UpdateModeTemporaryPayload = Omit<OperationModeTemporary, 'id' | 'dimming_periods'> & {
  dimming_periods?: DimmingPeriods[];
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

export interface TemporaryPublicLightingPoint extends Omit<DefaultPublicLightingPoint, 'city'> {
  group_id: number;
  citie_id: number;
  remote_management_modules: RemoteManagementModule[];
}
