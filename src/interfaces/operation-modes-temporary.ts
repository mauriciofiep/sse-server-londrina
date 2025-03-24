import { DefaultFiltersProps } from './default-filters-props';
import { DimmingPeriod } from './operation-modes';

export interface OperationModeTemporary {
  id: number;
  description: string;
  functioning_mode: string;
  date_turn_on: string;
  date_turn_off: string;
  time_turn_on: string;
  time_turn_off: string;
  confirm_dimming_mismatch?: number;
  dimming_periods: DimmingPeriod[];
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
