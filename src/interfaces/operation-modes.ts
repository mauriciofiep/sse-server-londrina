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
  confirm_dimming_mismatch?: boolean;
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
  dimming_periods: DimmingPeriod[];
}

export interface UpdateOperationModePayload {
  description: string;
  functioning_mode: string;
  date_turn_on?: string;
  date_turn_off?: string;
  time_turn_on?: string;
  time_turn_off?: string;
  confirm_dimming_mismatch: boolean;
  dimming_periods: DimmingPeriod[];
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
