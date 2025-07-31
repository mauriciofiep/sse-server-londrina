import { DefaultFiltersProps } from './default-filters-props';
import { DefaultFormProps } from './default-form-props';
import { DefaultPublicLightingPoint } from './public-lighting-point';

interface LuminaireModelProps {
  id: number | null;
  model: string | null;
  direction: string | null;
}

interface RemoteManagementModuleProps {
  id: number | null;
  mac: string | null;
}

interface GatewayProps {
  id: number | null;
  mac: string | null;
}

interface TelemetryProps {
  id: number | null;
  voltage: string | null;
  current: string | null;
}

/**
 * status
 * 0 = E = Não enviado
 * 1 = A = Aberto
 * 2 = F = Fechado
 * 3 = C = Cancelado
 */
type OccurrenceStatus = 0 | 1 | 2 | 3;

interface modulesWithOccurrences {
  id: number;
  mac: string;
}
interface luminairesWithOccurrences {
  id: number;
  model: string;
}
export interface OccurrenceProps {
  id: number;
  type: string;
  type_label: string;
  sub_type: string;
  sub_type_label: string;
  status: OccurrenceStatus;
  status_label: string;
  date_time_registration: string;
  date_time_receipt: string;
  date_time_sending_exati: string;
  date_time_closing: string;
  source: string;
  public_lighting_point: DefaultPublicLightingPoint;
  luminaire_model: LuminaireModelProps;
  remote_management_module: RemoteManagementModuleProps;
  gateway: GatewayProps;
  telemetry: TelemetryProps;
  modules_with_occurrences: modulesWithOccurrences[];
  luminaires_with_occurrences: luminairesWithOccurrences[];
}

export interface OccurrenceFiltersProps extends DefaultFiltersProps {
  search?: string;
  type?: string;
  sub_type?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
}

export interface OccurrenceHistoryFilterProps {
  remote_management_module: string;
  luminaire_model: string;
}

export interface OccurrenceTypeOption {
  label: string;
  value: 'N' | 'D' | 'T' | 'G';
}

export interface OccurrenceStatusOption {
  label: string;
  value: `${OccurrenceStatus}`;
}

// Context
export interface OccurrencePageContextType {
  occurrence: OccurrenceProps | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
  setData: (occurrence: OccurrenceProps) => void;
}

export interface OccurrenceFormProps extends DefaultFormProps {
  occurrence?: OccurrenceProps;
}
