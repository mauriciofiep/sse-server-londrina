import { DefaultFiltersProps } from './default-filters-props';
import { DefaultFormProps } from './default-form-props';

export interface PublicLightingPointProps {
  id: number;
  group_id: number;
  citie_id: number;
  tag: number;
  point_type: string;
  is_risk_area_for_wining_theft: boolean;
  consumer_unit_code: number;
  photo_lighting_point: unknown;
  longitude: string;
  latitude: string;
  location: string;
  region: string;
  postal_code: number;
  public_place: string;
  number: number;
  neighborhood: string;
  observation: string;
  selected: boolean;
  abnormality: boolean;
  status: number;
}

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
  status: OccurrenceStatus;
  date_time_registration: string;
  date_time_receipt: string;
  date_time_sending_exati: string;
  date_time_closing: string;
  source: string;
  public_lighting_point: PublicLightingPointProps;
  luminaire_model: LuminaireModelProps;
  remote_management_module: RemoteManagementModuleProps;
  gateway: GatewayProps;
  telemetry: TelemetryProps;
  modulesWithOccurrences: modulesWithOccurrences[];
  luminairesWithOccurrences: luminairesWithOccurrences[];
}

export interface OccurrenceFiltersProps extends DefaultFiltersProps {
  search?: string;
  type?: string;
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
  value: 'L' | 'D' | 'T' | 'G';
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
