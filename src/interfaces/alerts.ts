import { DefaultFiltersProps } from './default-filters-props';
import { DefaultPublicLightingPoint } from './public-lighting-point';

export interface AlertPublicLightingPoint
  extends Omit<DefaultPublicLightingPoint, 'city' | 'state'> {
  group_id: number;
  citie_id: number;
  pivot: {
    alert_id: number;
    public_lighting_point_id: number;
  };
}

/**
 * Payload parcial de alerta recebido via SSE
 * Contém apenas dados essenciais (sem public_lighting_point)
 */
export interface AlertNotificationData {
  id: number;
  date_time_registration: string;
  status: number;
  status_label: string;
}

export interface AlertProps {
  id: number;
  date_time_registration: string;
  status: number;
  status_label: string;
  public_lighting_point: AlertPublicLightingPoint[];
}

export interface AlertFiltersProps extends DefaultFiltersProps {
  search?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
}

export interface AlertStatusSelectOption {
  label: string;
  value: `${1 | 2 | 3 | 4}`;
}
