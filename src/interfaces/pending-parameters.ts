import { DefaultFiltersProps } from './default-filters-props';

export interface PendingParametersFiltersProps extends DefaultFiltersProps {
  origin?: string | number;
  status?: string | number;
  start_date?: string;
  end_date?: string;
  module?: string;
}

export interface PendingParametersProps {
  id: number;
  remote_management_module_id: number;
  public_lighting_point_id: number;
  mac: string;
  tag: string;
  status: number;
  status_label: string;
  origin: number;
  origin_label: string;
  created_at: string;
}
