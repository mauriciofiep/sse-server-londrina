import { DefaultFiltersProps } from './default-filters-props';

export interface AlertProps {
  [key: string]: unknown;
}

export interface AlertFiltersProps extends DefaultFiltersProps {
  address?: string;
  status?: string;
  date_turn_on?: string;
  date_turn_off?: string;
  [key: string]: unknown;
}
